const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  // Proxy only API routes to local backend, don't proxy webpack files or React files
  const proxyOptions = {
    target: 'http://127.0.0.1:5000',
    changeOrigin: true,
    onError: (err, req, res) => {
      console.error('Backend connection error:', err.message);
      res.status(503).json({ error: 'Backend server is not running. Make sure to start the Python backend.' });
    }
  };

  app.use('/generate-link', createProxyMiddleware(proxyOptions));
  app.use('/class-data', createProxyMiddleware(proxyOptions));
  app.use('/student-data', createProxyMiddleware(proxyOptions));
  app.use('/getClassData', createProxyMiddleware(proxyOptions));
  app.use('/getStudentData', createProxyMiddleware(proxyOptions));
};
