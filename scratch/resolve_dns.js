import dns from 'dns';

dns.resolve4('yspwanmcjmdcghdvyyae.supabase.co', (err, addresses) => {
  if (err) {
    console.error("Default DNS lookup error:", err);
  } else {
    console.log("Default DNS lookup addresses:", addresses);
  }
});

// Try using Cloudflare DNS resolver (1.1.1.1) to resolve
const resolver = new dns.Resolver();
resolver.setServers(['1.1.1.1', '8.8.8.8']);
resolver.resolve4('yspwanmcjmdcghdvyyae.supabase.co', (err, addresses) => {
  if (err) {
    console.error("Custom DNS (1.1.1.1 / 8.8.8.8) lookup error:", err);
  } else {
    console.log("Custom DNS (1.1.1.1 / 8.8.8.8) lookup addresses:", addresses);
  }
});
