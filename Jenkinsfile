pipeline {
    agent {
        kubernetes {
            yaml '''
apiVersion: v1
kind: Pod
spec:
  volumes:
    - name: docker-socket
      emptyDir: {}
  containers:
    - name: docker
      image: docker:24.0-dind
      securityContext:
        privileged: true
      volumeMounts:
        - name: docker-socket
          mountPath: /var/run
'''
        }
    }

    environment {
        ACR = 'k8straining22june.azurecr.io'
        IMAGE = "${ACR}/webapp"
        TAG = "${BUILD_NUMBER}"
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build & Push (DinD)') {
            steps {
                container('docker') {
                    sh '''
                    echo "Waiting for Docker daemon..."
                    for i in $(seq 1 30); do
                      docker version && break
                      echo "Docker not ready yet..."
                      sleep 3
                    done
                    '''

                    sh "docker build -t ${IMAGE}:${TAG} ."

                    withCredentials([usernamePassword(
                        credentialsId: 'acr-credentials',
                        usernameVariable: 'ACR_USER',
                        passwordVariable: 'ACR_PASS'
                    )]) {
                        sh '''
                        echo "$ACR_PASS" | docker login ${ACR} -u "$ACR_USER" --password-stdin
                        docker push ${IMAGE}:${TAG}
                        '''
                    }
                }
            }
        }

        stage('Deploy to K8s') {
            steps {
                container('docker') {
                    sh '''
                    apk add --no-cache curl

                    curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
                    chmod +x kubectl

                    ./kubectl create namespace webapp-lab --dry-run=client -o yaml | ./kubectl apply -f -

                    sed "s|MY_ACR_IMAGE_PLACEHOLDER|${IMAGE}:${TAG}|g" k8s/deployment.yaml > /tmp/deployment.yaml

                    ./kubectl apply -f k8s/service.yaml -n webapp-lab
                    ./kubectl apply -f /tmp/deployment.yaml -n webapp-lab

                    ./kubectl rollout status deployment/k8s-webapp-lab -n webapp-lab --timeout=180s
                    ./kubectl get pods -n webapp-lab -o wide
                    ./kubectl get svc -n webapp-lab
                    '''
                }
            }
        }
    }
}
