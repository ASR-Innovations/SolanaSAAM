import React from 'react';
import { Github, Twitter, MessageCircle, Heart, Sparkles } from 'lucide-react';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  const socialLinks = [
    { icon: Twitter, href: '#', label: 'Twitter', color: 'hover:text-blue-500' },
    { icon: Github, href: '#', label: 'GitHub', color: 'hover:text-gray-900' },
    { icon: MessageCircle, href: '#', label: 'Discord', color: 'hover:text-indigo-500' },
  ];

  const footerLinks = [
    {
      title: 'Product',
      links: [
        { name: 'Swap', href: '/' },
        { name: 'Liquidity', href: '/liquidity' },
        { name: 'Pools', href: '/pools' },
        { name: 'Analytics', href: '#' },
      ],
    },
    {
      title: 'Resources',
      links: [
        { name: 'Documentation', href: '#' },
        { name: 'API', href: '#' },
        { name: 'Support', href: '#' },
        { name: 'Blog', href: '#' },
      ],
    },
    {
      title: 'Company',
      links: [
        { name: 'About', href: '#' },
        { name: 'Careers', href: '#' },
        { name: 'Terms', href: '#' },
        { name: 'Privacy', href: '#' },
      ],
    },
  ];

  return (
    <footer className="glass border-t border-gray-200/50 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-8">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center space-x-3 mb-4 group">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-600 via-pink-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/30 group-hover:scale-110 transition-transform">
                <Sparkles className="text-white w-5 h-5" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-purple-600 via-pink-500 to-indigo-600 bg-clip-text text-transparent">
                Solana DEX
              </span>
            </div>
            <p className="text-gray-600 text-sm mb-6 max-w-xs">
              Lightning-fast decentralized exchange built on Solana. Trade with confidence and speed.
            </p>
            <div className="flex items-center space-x-3">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  className={`w-10 h-10 bg-white/80 backdrop-blur-xl border border-gray-200 rounded-xl flex items-center justify-center text-gray-600 ${social.color} transition-all hover:shadow-lg hover:-translate-y-1 group`}
                  aria-label={social.label}
                >
                  <social.icon size={18} className="group-hover:scale-110 transition-transform" />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {footerLinks.map((section) => (
            <div key={section.title}>
              <h3 className="text-gray-900 font-bold text-sm mb-4">{section.title}</h3>
              <ul className="space-y-3">
                {section.links.map((link) => (
                  <li key={link.name}>
                    <a
                      href={link.href}
                      className="text-gray-600 hover:text-purple-600 text-sm transition-colors hover:translate-x-1 inline-block"
                    >
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom */}
        <div className="pt-8 border-t border-gray-200">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-gray-600 text-sm flex items-center gap-2">
              © {currentYear} Solana DEX. Made with <Heart size={14} className="text-red-500 fill-red-500 animate-pulse" /> for the community
            </p>
            <div className="flex items-center gap-6">
              <a href="#" className="text-gray-600 hover:text-purple-600 text-sm transition-colors">
                Terms of Service
              </a>
              <a href="#" className="text-gray-600 hover:text-purple-600 text-sm transition-colors">
                Privacy Policy
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
