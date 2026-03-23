const Service = require('node-windows').Service;
const path = require('path');

// Create a new service object
const svc = new Service({
  name: 'JourneyPlatform',
  description: 'Access Bank Customer Journey Engagement Platform',
  script: path.join(__dirname, 'server.js'),
  env: [{
    name: "NODE_ENV",
    value: "production"
  }, {
    name: "PORT",
    value: "3000"
  }],
  // Service configuration
  wait: 2,
  grow: 0.5,
  maxRestarts: 5,
  // Log configuration
  logpath: path.join(__dirname, 'logs'),
  logOnAs: {
    account: 'LocalSystem',
    password: ''
  }
});

// Listen for the "install" event
svc.on('install', function() {
  console.log('Service installed successfully!');
  console.log('Starting service...');
  svc.start();
});

// Listen for the "alreadyinstalled" event
svc.on('alreadyinstalled', function() {
  console.log('Service is already installed.');
  console.log('Starting service...');
  svc.start();
});

// Listen for the "start" event
svc.on('start', function() {
  console.log('Service started successfully!');
  console.log('Service name: JourneyPlatform');
  console.log('You can manage this service through Windows Services (services.msc)');
});

// Listen for errors
svc.on('error', function(err) {
  console.error('Service error:', err);
});

// Install the service
console.log('Installing Journey Platform as Windows Service...');
svc.install();
