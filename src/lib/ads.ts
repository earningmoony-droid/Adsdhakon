export const showMonetageAd = (type: 'video' | 'pop' | 'inApp' = 'video'): Promise<boolean> => {
  return new Promise((resolve, reject) => {
    // @ts-ignore
    if (typeof show_9049823 === 'function') {
      if (type === 'video') {
         // @ts-ignore
        show_9049823().then(() => {
          resolve(true);
        }).catch((e: any) => reject(e));
      } else if (type === 'pop') {
         // @ts-ignore
        show_9049823('pop').then(() => {
          resolve(true);
        }).catch((e: any) => reject(e));
      } else {
         // @ts-ignore
        show_9049823({ type: 'inApp' });
        resolve(true);
      }
    } else {
      console.warn('Monetage SDK not loaded, using fallback');
      setTimeout(() => resolve(true), 2000); // Simulate for dev
    }
  });
};

export const openAdstraLink = () => {
  window.open('https://www.profitablecpmratenetwork.com/dihwqaqt5?key=e31718c1cf4d6fa3f8b88d2fccea1757', '_blank');
};
