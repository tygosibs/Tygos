/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Star,
  Search,
} from 'lucide-react';
import { MOCK_CUSTOMERS } from '../../data/mockData.ts';
import { Customer } from '../../types/index.ts';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { formatNumber } from '../../i18n/formatters.ts';

export const CrmModule: React.FC = () => {
  const { t, language, formatCurrency } = useI18n();
  const isAr = language === 'ar';
  const [selectedCustomer, setSelectedCustomer] = useState<Customer>(MOCK_CUSTOMERS[0]);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCustomers = MOCK_CUSTOMERS.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.phone.includes(searchQuery)
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[#0A2A6B] dark:text-[#F6EFE3]">
            {t('crm.title', 'Guest Directory & Loyalty')}
          </h1>
          <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] mt-1">
            {t('crm.subtitle', 'Guest visit histories, loyalty points, dining preferences, and ratings.')}
          </p>
        </div>

        <div className="flex items-center gap-2 px-3.5 py-2 bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl text-xs font-bold self-start sm:self-auto">
          <Star className="w-4 h-4 fill-[#FF7A00] text-[#FF7A00]" />
          <span dir="ltr">4.9 / 5.0</span>
          <span>{t('crm.guestIndex', 'Guest Rating')}</span>
        </div>
      </div>

      {/* 2-Column Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Customer Directory */}
        <div className="lg:col-span-5 bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-4 shadow-xs space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#6B665E] dark:text-[#8A9AB8] absolute start-3 top-2.5" />
            <input
              type="text"
              placeholder={t('crm.searchPlaceholder', 'Search guest by name, VIP code, or phone...')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full ps-9 pe-3 py-2 bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl text-xs text-[#2E2A26] dark:text-[#F6EFE3] placeholder-[#6B665E] focus:outline-none focus:border-[#0A2A6B]"
            />
          </div>

          <div className="space-y-2 max-h-[600px] overflow-y-auto pe-1">
            {filteredCustomers.map((cust) => {
              const isSelected = selectedCustomer.id === cust.id;
              return (
                <div
                  key={cust.id}
                  onClick={() => setSelectedCustomer(cust)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-[#F6EFE3] dark:bg-[#071A3D] border-[#FF7A00] shadow-xs'
                      : 'bg-[#FFFDF8] dark:bg-[#12264E] border-[#E4D8C5] dark:border-[#203B70] hover:border-[#0A2A6B]'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                          {cust.name}
                        </span>
                        <span className="text-[10px] font-bold text-[#6B665E] dark:text-[#8A9AB8]" dir="ltr">
                          [{cust.code}]
                        </span>
                      </div>
                      <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] mt-0.5" dir="ltr">{cust.phone}</p>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                        cust.loyaltyTier === 'Platinum'
                          ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                          : 'bg-[#FFF5EC] dark:bg-[#2A1B12] text-[#FF7A00]'
                      }`}
                    >
                      {cust.loyaltyTier}
                    </span>
                  </div>

                  <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-[#E4D8C5] dark:border-[#203B70] text-[11px] text-[#6B665E] dark:text-[#8A9AB8]">
                    <span>
                      {formatNumber(cust.totalVisits, language)} {t('crm.totalVisits', 'Visits')}
                    </span>
                    <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                      {formatCurrency(cust.totalSpent)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Guest Profile & Visit History */}
        <div className="lg:col-span-7 bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E4D8C5] dark:border-[#203B70] gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {selectedCustomer.name}
                </h3>
                <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-[#FFF5EC] dark:bg-[#2A1B12] text-[#FF7A00] border border-[#FF7A00]/40">
                  {selectedCustomer.loyaltyTier} {t('crm.member', 'Member')}
                </span>
              </div>
              <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] mt-1">
                {t('crm.lastVisit', 'Last Visit:')}{' '}
                <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                  {selectedCustomer.lastVisit}
                </span>
              </p>
            </div>

            <span className="px-3 py-1.5 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] font-bold text-[#0A2A6B] dark:text-[#F6EFE3] text-xs" dir="ltr">
              ⭐ {selectedCustomer.satisfactionRating} {t('crm.rating', 'Rating')}
            </span>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3.5 bg-[#F6EFE3] dark:bg-[#071A3D] rounded-xl border border-[#E4D8C5] dark:border-[#203B70] text-center">
              <span className="text-[11px] font-semibold text-[#6B665E] dark:text-[#8A9AB8] block">
                {t('crm.lifetimeSpend', 'Total Spend')}
              </span>
              <span className="text-lg font-black text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                {formatCurrency(selectedCustomer.totalSpent)}
              </span>
            </div>
            <div className="p-3.5 bg-[#F6EFE3] dark:bg-[#071A3D] rounded-xl border border-[#E4D8C5] dark:border-[#203B70] text-center">
              <span className="text-[11px] font-semibold text-[#6B665E] dark:text-[#8A9AB8] block">
                {t('crm.rewardPoints', 'Reward Points')}
              </span>
              <span className="text-lg font-black text-[#FF7A00]" dir="ltr">
                {formatNumber(selectedCustomer.loyaltyPoints, language)} {t('crm.points', 'pts')}
              </span>
            </div>
            <div className="p-3.5 bg-[#F6EFE3] dark:bg-[#071A3D] rounded-xl border border-[#E4D8C5] dark:border-[#203B70] text-center">
              <span className="text-[11px] font-semibold text-[#6B665E] dark:text-[#8A9AB8] block">
                {t('crm.totalVisits', 'Visits')}
              </span>
              <span className="text-lg font-black text-emerald-600 dark:text-emerald-400" dir="ltr">
                {formatNumber(selectedCustomer.totalVisits, language)}
              </span>
            </div>
          </div>

          {/* Contact & Dietary Preferences */}
          <div className="p-4 bg-[#F6EFE3] dark:bg-[#071A3D] rounded-xl border border-[#E4D8C5] dark:border-[#203B70] text-xs space-y-2.5">
            <h4 className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
              {t('crm.preferencesTitle', 'Guest Preferences')}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <span className="text-[#6B665E] dark:text-[#8A9AB8] block">{t('crm.directPhone', 'Phone')}</span>
                <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                  {selectedCustomer.phone}
                </span>
              </div>
              <div>
                <span className="text-[#6B665E] dark:text-[#8A9AB8] block">{t('crm.emailDispatch', 'Email')}</span>
                <span className="font-semibold text-[#2E2A26] dark:text-[#C9D2E8]" dir="ltr">
                  {selectedCustomer.email}
                </span>
              </div>
              <div>
                <span className="text-[#6B665E] dark:text-[#8A9AB8] block">{t('crm.favoriteDish', 'Favorite Dish')}</span>
                <span className="font-bold text-[#FF7A00]">
                  {selectedCustomer.favoriteDish}
                </span>
              </div>
              <div>
                <span className="text-[#6B665E] dark:text-[#8A9AB8] block">{t('crm.seatingPreference', 'Seating Preference')}</span>
                <span className="text-[#2E2A26] dark:text-[#C9D2E8]">
                  {t('crm.seatingDesc', 'Main Dining Quiet Corner or VIP Lounge')}
                </span>
              </div>
            </div>
          </div>

          {/* Recent Visit & Order Log */}
          <div>
            <h4 className="text-xs font-bold text-[#0A2A6B] dark:text-[#F6EFE3] mb-2">
              {t('crm.recentHistory', 'Recent Visits')}
            </h4>
            <div className="p-3 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] flex items-center justify-between text-xs">
              <div>
                <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {isAr ? 'خدمة العشاء · طاولة T01' : 'Dinner Service · Table T01'}
                </span>
                <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8]">
                  Tygos Prime Truffle Ribeye x2, Signature Botanical Mocktail x2
                </p>
              </div>
              <div className="text-end">
                <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                  {formatCurrency(184.5)}
                </span>
                <span className="block text-[10px] text-emerald-600 dark:text-emerald-400 font-bold" dir="ltr">
                  +{formatNumber(185, language)} {t('crm.points', 'pts')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
