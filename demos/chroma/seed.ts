// Sample data for the hosted demo, based on ufund-api/data with the test entries cleaned up.
const cart = () => ({ itemsInShoppingCart: [] as object[] });

export const SEED = {
  needs: [
    { name: 'Backup Power Supply (UPS)', cost: 149.99, currentQuantity: 14, requiredQuantity: 20, type: 'hardware', bundleId: null },
    { name: 'Ethernet Cable (100ft Cat6)', cost: 25.99, currentQuantity: 52, requiredQuantity: 200, type: 'hardware', bundleId: null },
    { name: 'Fiber Optic Modem', cost: 89.5, currentQuantity: 16, requiredQuantity: 60, type: 'hardware', bundleId: null },
    { name: 'Network Switch (24-Port)', cost: 120, currentQuantity: 28, requiredQuantity: 40, type: 'hardware', bundleId: null },
    { name: 'Outdoor Signal Booster', cost: 79.95, currentQuantity: 10, requiredQuantity: 25, type: 'hardware', bundleId: null },
    { name: 'Wi-Fi Router', cost: 44.99, currentQuantity: 17, requiredQuantity: 100, type: 'hardware', bundleId: null },
  ],
  bundles: [
    {
      id: 'home-connectivity-kit', name: 'Home Connectivity Kit',
      description: 'Everything one household needs to get online',
      needNames: ['Fiber Optic Modem', 'Wi-Fi Router', 'Ethernet Cable (100ft Cat6)'],
    },
  ],
  subscriptions: [
    {
      id: 'sub-200', name: 'Student Plus+', target: ['Students'], down_up_mbps: '300/30',
      data_policy: 'Unlimited (network management above 1.5 TB)',
      monthly_price_usd: 65, subsidized_price_usd: 25, ten_percent_bundle_enhancement: true,
    },
    {
      id: 'sub-300', name: 'Community Family', target: ['Families', 'Shared housing'], down_up_mbps: '500/50',
      data_policy: 'Unlimited', monthly_price_usd: 75, subsidized_price_usd: 28, ten_percent_bundle_enhancement: true,
    },
  ],
  users: [
    { id: '1', username: 'donor', email: 'donor@example.com', password: 'demo', role: 'HELPER', shoppingCart: cart(), subscription_id: null },
    { id: '2', username: 'admin', email: 'admin@example.com', password: 'demo', role: 'ADMIN', shoppingCart: cart(), subscription_id: null },
  ],
};
