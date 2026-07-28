self.addEventListener('push', event => {
    const data = event.data?.json() || {};
    self.registration.showNotification(data.title || "No title", {
      body: data.body || "No message",
      icon: '/logo192.png',
    });
  });
  