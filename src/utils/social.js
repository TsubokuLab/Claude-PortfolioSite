export const socialLinks = [
  { name: 'X', url: 'https://x.com/kohack_v', icon: 'fa-x-twitter', color: '#000000' },
  { name: 'Instagram', url: 'https://www.instagram.com/kohack_v/', icon: 'fa-instagram', color: '#E1306C' },
  { name: 'YouTube', url: 'https://www.youtube.com/TeruakiTsubokura', icon: 'fa-youtube', color: '#FF0000' },
  { name: 'Facebook', url: 'https://www.facebook.com/teruaki.tsubokura', icon: 'fa-facebook', color: '#1877F2' },
  { name: 'GitHub', url: 'https://github.com/TsubokuLab', icon: 'fa-github', color: '#333333' },
  { name: 'BOOTH', url: 'https://tsubokulab.booth.pm/', icon: 'fa-store', customIcon: true },
  { name: 'FANBOX', url: 'https://tsubokulab.fanbox.cc/', icon: 'fa-gift', customIcon: true },
];
export const getSocial = name => socialLinks.find(link => link.name === name)?.url;
