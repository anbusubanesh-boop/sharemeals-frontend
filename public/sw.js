self.addEventListener('push', (event) => {
  let data = { title: '🍱 New Food Donation!', body: 'New surplus food is available near you.' };
  
  if (event.data) {
    try {
      data = event.data.json();
    } catch (e) {
      data = { title: '🍱 New Food Donation!', body: event.data.text() };
    }
  }

  const options = {
    body: data.body,
    icon: '/favicon.svg',
    badge: '/favicon.svg',
    vibrate: [200, 100, 200],
    data: {
      url: data.url || '/'
    }
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      const destinationUrl = event.notification.data?.url || '/';
      
      for (const client of clientList) {
        if (client.url.includes(destinationUrl) && 'focus' in client) {
          return client.focus();
        }
      }
      
      if (clients.openWindow) {
        return clients.openWindow(destinationUrl);
      }
    })
  );
});
