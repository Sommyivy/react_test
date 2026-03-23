const Service = require('node-windows').Service;
const path = require('path');

// Create a new service object
const svc = new Service({
  name: 'JourneyPlatform',
  script: path.join(__dirname, 'server.js')
});

// Listen for the "stop" event
svc.on('stop', function() {
  console.log('Service stopped.');
});

// Listen for the "uninstall" event
svc.on('uninstall', function() {
  console.log('Service uninstalled successfully!');
  console.log('The service exists:', svc.exists);
});

// Listen for errors
svc.on('error', function(err) {
  console.error('Service error:', err);
});

// Uninstall the service
console.log('Uninstalling Journey Platform Windows Service...');
svc.uninstall();
