/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Search, X, Utensils, Users, Building, Package, DollarSign, ArrowRight, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';
import {
  MOCK_MENU_ITEMS,
  MOCK_CUSTOMERS,
  MOCK_ESTABLISHMENTS,
} from '../../data/mockData.ts';

export const GlobalSearchModal: React.FC = () => {
  const { isSearchOpen, setIsSearchOpen, setActiveView } = useAuth();
  const { t, language, dir, formatCurrency } = useI18n();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(!isSearchOpen);
      }
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen, setIsSearchOpen]);

  if (!isSearchOpen) return null;

  const isAr = language === 'ar';
  const q = query.toLowerCase().trim();

  const matchedProducts = MOCK_MENU_ITEMS.filter((item) =>
    item.name.toLowerCase().includes(q) || item.category.toLowerCase().includes(q)
  );
  const matchedCustomers = MOCK_CUSTOMERS.filter((c) =>
    c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q)
  );
  const matchedEsts = MOCK_ESTABLISHMENTS.filter((est) =>
    est.name.toLowerCase().includes(q) || est.code.toLowerCase().includes(q)
  );

  const navigateTo = (view: string) => {
    setActiveView(view);
    setIsSearchOpen(false);
    setQuery('');
  };

  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-[#071A3D]/60 backdrop-blur-xs animate-fade-in">
      <div className="w-full max-w-2xl bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl shadow-2xl overflow-hidden flex flex-col text-[#2E2A26] dark:text-[#C9D2E8]">
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-[#E4D8C5] dark:border-[#203B70] bg-[#F6EFE3] dark:bg-[#071A3D] gap-3">
          <Search className="w-5 h-5 text-[#0A2A6B] dark:text-[#F6EFE3] shrink-0" />
          <input
            type="text"
            placeholder={t('search.placeholder', 'Search across Menu, Guests, Inventory, Accounts...')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            className="w-full bg-transparent text-sm text-[#2E2A26] dark:text-[#F6EFE3] placeholder-[#6B665E] dark:placeholder-[#8A9AB8] focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3] rounded cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <span className="text-[10px] text-[#6B665E] dark:text-[#8A9AB8] border border-[#E4D8C5] dark:border-[#203B70] px-1.5 py-0.5 rounded font-bold" dir="ltr">
            ESC
          </span>
        </div>

        {/* Results Area */}
        <div className="max-h-96 overflow-y-auto p-4 space-y-4 divide-y divide-[#E4D8C5] dark:divide-[#203B70]">
          {/* Quick Categories Bar */}
          {!query && (
            <div className="py-1">
              <span className="text-xs font-bold text-[#0A2A6B] dark:text-[#F6EFE3] mb-3 block">
                {t('search.shortcuts', 'Quick Navigation Shortcuts')}
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <button
                  onClick={() => navigateTo('pos')}
                  className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] hover:border-[#FF7A00] text-xs font-semibold text-[#0A2A6B] dark:text-[#F6EFE3] text-start transition-colors cursor-pointer"
                >
                  <Utensils className="w-4 h-4 text-[#FF7A00] shrink-0" />
                  <span>{t('navigation.pos', 'Point of Sale')}</span>
                </button>
                <button
                  onClick={() => navigateTo('cost_control')}
                  className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] hover:border-[#FF7A00] text-xs font-semibold text-[#0A2A6B] dark:text-[#F6EFE3] text-start transition-colors cursor-pointer"
                >
                  <DollarSign className="w-4 h-4 text-[#0A2A6B] dark:text-[#F6EFE3] shrink-0" />
                  <span>{t('navigation.costControl', 'Cost Control')}</span>
                </button>
                <button
                  onClick={() => navigateTo('inventory')}
                  className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] hover:border-[#FF7A00] text-xs font-semibold text-[#0A2A6B] dark:text-[#F6EFE3] text-start transition-colors cursor-pointer"
                >
                  <Package className="w-4 h-4 text-[#0A2A6B] dark:text-[#F6EFE3] shrink-0" />
                  <span>{t('navigation.inventory', 'Inventory')}</span>
                </button>
                <button
                  onClick={() => navigateTo('crm')}
                  className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] hover:border-[#FF7A00] text-xs font-semibold text-[#0A2A6B] dark:text-[#F6EFE3] text-start transition-colors cursor-pointer"
                >
                  <Users className="w-4 h-4 text-[#0A2A6B] dark:text-[#F6EFE3] shrink-0" />
                  <span>{t('crm.guestDirectory', 'Guest Directory')}</span>
                </button>
                <button
                  onClick={() => navigateTo('super_admin')}
                  className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] hover:border-[#FF7A00] text-xs font-semibold text-[#0A2A6B] dark:text-[#F6EFE3] text-start transition-colors cursor-pointer"
                >
                  <Building className="w-4 h-4 text-[#0A2A6B] dark:text-[#F6EFE3] shrink-0" />
                  <span>{t('admin.controlCenter', 'Platform Control')}</span>
                </button>
              </div>
            </div>
          )}

          {/* Products & Recipes */}
          {matchedProducts.length > 0 && (
            <div className="pt-3">
              <span className="text-xs font-bold text-[#0A2A6B] dark:text-[#F6EFE3] mb-2 block">
                {t('search.menuRecipes', 'Menu & Recipes')} ({matchedProducts.length})
              </span>
              <div className="space-y-1">
                {matchedProducts.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    onClick={() => navigateTo('menu')}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-[#F6EFE3] dark:hover:bg-[#071A3D] cursor-pointer text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">{item.name}</p>
                      <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8]">
                        {item.category} · {item.department}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#FF7A00]" dir="ltr">
                        {formatCurrency(item.sellingPrice)}
                      </span>
                      <ArrowIcon className="w-3.5 h-3.5 text-[#6B665E] dark:text-[#8A9AB8]" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Guests & CRM */}
          {matchedCustomers.length > 0 && (
            <div className="pt-3">
              <span className="text-xs font-bold text-[#0A2A6B] dark:text-[#F6EFE3] mb-2 block">
                {t('search.guestsCrm', 'Guests & CRM')} ({matchedCustomers.length})
              </span>
              <div className="space-y-1">
                {matchedCustomers.slice(0, 3).map((c) => (
                  <div
                    key={c.id}
                    onClick={() => navigateTo('crm')}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-[#F6EFE3] dark:hover:bg-[#071A3D] cursor-pointer text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                        {c.name} <span className="text-[#6B665E] dark:text-[#8A9AB8]" dir="ltr">({c.code})</span>
                      </p>
                      <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8]">
                        {c.loyaltyTier} · {formatCurrency(c.totalSpent)}
                      </p>
                    </div>
                    <ArrowIcon className="w-3.5 h-3.5 text-[#6B665E] dark:text-[#8A9AB8]" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Establishments (for Super Admin) */}
          {matchedEsts.length > 0 && (
            <div className="pt-3">
              <span className="text-xs font-bold text-[#0A2A6B] dark:text-[#F6EFE3] mb-2 block">
                {t('search.establishments', 'Establishments')} ({matchedEsts.length})
              </span>
              <div className="space-y-1">
                {matchedEsts.slice(0, 3).map((est) => (
                  <div
                    key={est.id}
                    onClick={() => navigateTo('super_admin')}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-[#F6EFE3] dark:hover:bg-[#071A3D] cursor-pointer text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                        {est.name} <span className="text-[#FF7A00]" dir="ltr">[{est.code}]</span>
                      </p>
                      <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8]">
                        {est.city}, {est.country}
                      </p>
                    </div>
                    <ArrowIcon className="w-3.5 h-3.5 text-[#6B665E] dark:text-[#8A9AB8]" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 bg-[#F6EFE3] dark:bg-[#071A3D] border-t border-[#E4D8C5] dark:border-[#203B70] flex items-center justify-between text-[11px] text-[#6B665E] dark:text-[#8A9AB8]">
          <span>{t('search.footerTip', 'Tip: Press ⌘K anywhere to launch search')}</span>
          <span className="text-[#0A2A6B] dark:text-[#F6EFE3] font-bold">
            {isAr ? 'البحث السريع · TYGOS' : 'TYGOS Quick Search'}
          </span>
        </div>
      </div>
    </div>
  );
};
