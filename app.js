const express = require('express');

const app = express();
const port = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.send(`
Hello from Kubernetes WebApp!
Version: v1.0
Pod: ${process.env.HOSTNAME}
Time: ${new Date().toISOString()}
Update code → Pipeline deploys v2 automatically!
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
