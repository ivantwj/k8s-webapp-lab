const express = require('express');

const app = express();
const port = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.send(`
Hello from Kubernetes WebApp!
Version: v2.0 - Updated via CI/CD Pipeline!
Pod: ${process.env.HOSTNAME}
Time: ${new Date().toISOString()}
Updated successfully by Jenkins CI/CD pipeline!
`);
});

app.get('/health', (req, res) => {
  res.json({
    status: 'UP',
    version: '1.0'
  });
});

app.listen(port, () => {
  console.log(`Server on port ${port}`);
});
