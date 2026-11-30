export interface SponsoredAd {
  id: string;
  title: { fa: string; en: string };
  seller: { fa: string; en: string };
  url: string;
}

export const sponsoredAds: SponsoredAd[] = [
  {
    id: 'iphone-17-pro-max',
    title: {
      fa: 'گوشی موبایل اپل مدل iPhone 17 Pro Max ZAA تک سیم کارت + eSim ظرفیت 256 گیگابایت و رم 12 گیگابایت - نات اکتیو',
      en: 'Apple iPhone 17 Pro Max ZAA (Single SIM + eSIM, 256GB / 12GB RAM - Not Active)',
    },
    seller: {
      fa: 'دیجی کالا',
      en: 'Digikala',
    },
    url: 'https://aflo.ir/gmVGdL2uKL',
  },
  {
    id: 'galaxy-a37',
    title: {
      fa: 'گوشی موبایل سامسونگ مدل Galaxy A37 دو سیمکارت ظرفیت 256 گیگابایت و رم 12 گیگابایت - ویتنام - به همراه شارژر 45 وات سامسونگ',
      en: 'Samsung Galaxy A37 (Dual SIM, 256GB / 12GB RAM - Vietnam + 45W Samsung Charger)',
    },
    seller: {
      fa: 'دیجی کالا',
      en: 'Digikala',
    },
    url: 'https://aflo.ir/jhYPb5Va7y',
  },
  {
    id: 'manto-sanaz-5',
    title: {
      fa: 'مانتو شلوار اداری ترگال مدل ساناز کد 5',
      en: 'Sanaz Formal Office Suit Set (Tergal Fabric, Code 5)',
    },
    seller: {
      fa: 'دیجی کالا',
      en: 'Digikala',
    },
    url: 'https://aflo.ir/zl1GHFw00Z',
  },
];
