/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  ArrowRightLeft,
  Search,
  Building,
  X,
} from 'lucide-react';
import { MOCK_STOCK_BALANCES, MOCK_WAREHOUSES } from '../../data/mockData.ts';
import { useSync } from '../../sync/SyncContext.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';

export const InventoryModule: React.FC = () => {
  const { addMockChange } = useSync();
  const { t, formatCurrency, language } = useI18n();
  const isAr = language === 'ar';

  const [selectedWarehouseId, setSelectedWarehouseId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [transferModal, setTransferModal] = useState(false);
  const [transferSource, setTransferSource] = useState('wh-1');
  const [transferDest, setTransferDest] = useState('wh-2');
  const [transferItem, setTransferItem] = useState('ING-001 (Black Angus Ribeye)');
  const [transferQty, setTransferQty] = useState('10');
  const [toastMessage, setToastMessage] = useState('');

  const filteredItems = MOCK_STOCK_BALANCES.filter((item) => {
    const matchesWh = selectedWarehouseId === 'all' || item.warehouseId === selectedWarehouseId;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.code.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesWh && matchesSearch;
  });

  const totalInventoryValuation = MOCK_STOCK_BALANCES.reduce(
    (sum, item) => sum + item.totalValuation,
    0
  );

  const handleExecuteTransfer = () => {
    addMockChange(
      'STOCK_MOVEMENT',
      `Inter-warehouse transfer: ${transferQty}kg ${transferItem} from Central to Kitchen`
    );
    setTransferModal(false);
    setToastMessage(
      isAr
        ? `تم تسجيل طلب التحويل #TR-${Date.now().toString().slice(-4)} بنجاح.`
        : `Transfer request #TR-${Date.now().toString().slice(-4)} processed.`
    );
    setTimeout(() => setToastMessage(''), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[#0A2A6B] dark:text-[#F6EFE3]">
            {t('inventory.title')}
          </h1>
          <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] mt-1">
            {t('inventory.subtitle')}
          </p>
        </div>

        <button
          onClick={() => setTransferModal(true)}
          className="px-4 py-2.5 text-xs font-bold rounded-xl bg-[#FF7A00] hover:bg-[#E66E00] text-[#FFFDF8] transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <ArrowRightLeft className="w-4 h-4" />
          <span>{t('inventory.transfer')}</span>
        </button>
      </div>

      {toastMessage && (
        <div className="p-3.5 bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold rounded-xl flex items-center justify-between animate-fade-in">
          <span>{toastMessage}</span>
          <button onClick={() => setToastMessage('')} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Warehouse Cards Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {MOCK_WAREHOUSES.map((wh) => (
          <div
            key={wh.id}
            onClick={() => setSelectedWarehouseId(wh.id === selectedWarehouseId ? 'all' : wh.id)}
            className={`p-4 rounded-2xl border cursor-pointer transition-all shadow-xs ${
              selectedWarehouseId === wh.id
                ? 'bg-[#F6EFE3] dark:bg-[#071A3D] border-[#FF7A00]'
                : 'bg-[#FFFDF8] dark:bg-[#12264E] border-[#E4D8C5] dark:border-[#203B70] hover:border-[#0A2A6B]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3] border border-[#E4D8C5] dark:border-[#203B70]" dir="ltr">
                {wh.code}
              </span>
              <Building className="w-4 h-4 text-[#FF7A00]" />
            </div>

            <h4 className="text-sm font-bold text-[#0A2A6B] dark:text-[#F6EFE3] mt-2">
              {wh.name}
            </h4>
            <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] mt-0.5">{wh.location}</p>

            <div className="flex items-center justify-between mt-3 pt-2 border-t border-[#E4D8C5] dark:border-[#203B70] text-xs">
              <span className="text-[#6B665E] dark:text-[#8A9AB8]">{wh.totalItems} {isAr ? 'صنف' : 'Items'}</span>
              <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                {formatCurrency(wh.totalValue)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Stock Balances Table */}
      <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl shadow-xs overflow-hidden">
        <div className="p-4 border-b border-[#E4D8C5] dark:border-[#203B70] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-1 max-w-sm">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-[#6B665E] dark:text-[#8A9AB8] absolute start-3 top-2.5" />
              <input
                type="text"
                placeholder={t('common.search')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full ps-9 pe-3 py-2 bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl text-xs text-[#2E2A26] dark:text-[#F6EFE3] placeholder-[#6B665E] focus:outline-none focus:border-[#0A2A6B]"
              />
            </div>
          </div>

          <button
            onClick={() => setSelectedWarehouseId('all')}
            className={`px-3.5 py-2 text-xs font-bold rounded-xl cursor-pointer ${
              selectedWarehouseId === 'all'
                ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                : 'bg-[#F6EFE3] dark:bg-[#071A3D] text-[#6B665E] dark:text-[#8A9AB8]'
            }`}
          >
            {t('common.all')}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3] border-b border-[#E4D8C5] dark:border-[#203B70] font-bold">
              <tr>
                <th className="py-3 px-4 text-start">{t('finance.accountCode')}</th>
                <th className="py-3 px-4 text-start">{t('menu.ingredient')}</th>
                <th className="py-3 px-3 text-start">{t('inventory.title')}</th>
                <th className="py-3 px-3 text-end">{t('menu.portionCost')}</th>
                <th className="py-3 px-3 text-end">{t('inventory.theoreticalStock')}</th>
                <th className="py-3 px-3 text-end">{t('inventory.bookStock')}</th>
                <th className="py-3 px-3 text-end">{t('inventory.physicalStock')}</th>
                <th className="py-3 px-3 text-end">{t('inventory.variance')}</th>
                <th className="py-3 px-3 text-end">{t('inventory.valuation')}</th>
                <th className="py-3 px-4 text-center">{t('common.status')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4D8C5] dark:divide-[#203B70]">
              {filteredItems.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-[#F6EFE3]/60 dark:hover:bg-[#071A3D]/60 transition-colors"
                >
                  <td className="py-3 px-4 font-bold text-[#0A2A6B] dark:text-[#F6EFE3] text-start" dir="ltr">
                    {item.code}
                  </td>
                  <td className="py-3 px-4 font-bold text-[#2E2A26] dark:text-[#F6EFE3] text-start">
                    {item.name}
                  </td>
                  <td className="py-3 px-3 text-[#6B665E] dark:text-[#8A9AB8] text-start">
                    {item.warehouseName.split(' ')[0]}
                  </td>
                  <td className="py-3 px-3 text-end text-[#2E2A26] dark:text-[#C9D2E8]" dir="ltr">
                    {formatCurrency(item.costPerUnit)} / {item.unit}
                  </td>
                  <td className="py-3 px-3 text-end text-[#2E2A26] dark:text-[#C9D2E8]" dir="ltr">
                    {item.theoreticalStock} {item.unit}
                  </td>
                  <td className="py-3 px-3 text-end text-[#2E2A26] dark:text-[#C9D2E8]" dir="ltr">
                    {item.bookStock} {item.unit}
                  </td>
                  <td className="py-3 px-3 text-end font-bold text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                    {item.physicalStock} {item.unit}
                  </td>
                  <td
                    className={`py-3 px-3 text-end font-bold ${
                      item.variance < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                    dir="ltr"
                  >
                    {item.variance === 0 ? '0.00' : `${item.variance} ${item.unit}`}
                  </td>
                  <td className="py-3 px-3 text-end font-bold text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                    {formatCurrency(item.totalValuation)}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                        item.status === 'in_stock'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : item.status === 'low_stock'
                          ? 'bg-[#FFF5EC] dark:bg-[#2A1B12] text-[#FF7A00]'
                          : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      {item.status.replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-3.5 bg-[#F6EFE3] dark:bg-[#071A3D] border-t border-[#E4D8C5] dark:border-[#203B70] flex items-center justify-between text-[11px] text-[#6B665E] dark:text-[#8A9AB8]">
          <span>{t('inventory.subtitle')}</span>
          <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
            {t('inventory.valuation')}: {formatCurrency(totalInventoryValuation)}
          </span>
        </div>
      </div>

      {/* Inter-Warehouse Transfer Modal */}
      {transferModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071A3D]/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-md bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#E4D8C5] dark:border-[#203B70]">
              <h3 className="text-sm font-bold text-[#0A2A6B] dark:text-[#F6EFE3] flex items-center gap-2">
                <ArrowRightLeft className="w-4 h-4 text-[#FF7A00]" />
                <span>{t('inventory.transfer')}</span>
              </h3>
              <button onClick={() => setTransferModal(false)} className="text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 my-4 text-xs">
              <div>
                <label className="block text-[#0A2A6B] dark:text-[#F6EFE3] font-bold mb-1">{t('inventory.sourceWh')}</label>
                <select
                  value={transferSource}
                  onChange={(e) => setTransferSource(e.target.value)}
                  className="w-full p-2.5 bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl text-[#2E2A26] dark:text-[#F6EFE3]"
                >
                  <option value="wh-1">Central Refrigerated & Dry Hub</option>
                  <option value="wh-2">Kitchen Hot Line & Walk-in Chiller</option>
                </select>
              </div>

              <div>
                <label className="block text-[#0A2A6B] dark:text-[#F6EFE3] font-bold mb-1">{t('inventory.destWh')}</label>
                <select
                  value={transferDest}
                  onChange={(e) => setTransferDest(e.target.value)}
                  className="w-full p-2.5 bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl text-[#2E2A26] dark:text-[#F6EFE3]"
                >
                  <option value="wh-2">Kitchen Hot Line & Walk-in Chiller</option>
                  <option value="wh-3">Main Lounge Cellar & Bar Store</option>
                  <option value="wh-4">Bakehouse & Pastry Cold Vault</option>
                </select>
              </div>

              <div>
                <label className="block text-[#0A2A6B] dark:text-[#F6EFE3] font-bold mb-1">{t('menu.ingredient')}</label>
                <input
                  type="text"
                  value={transferItem}
                  onChange={(e) => setTransferItem(e.target.value)}
                  className="w-full p-2.5 bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl text-[#2E2A26] dark:text-[#F6EFE3]"
                />
              </div>

              <div>
                <label className="block text-[#0A2A6B] dark:text-[#F6EFE3] font-bold mb-1">{t('common.quantity')}</label>
                <input
                  type="number"
                  value={transferQty}
                  onChange={(e) => setTransferQty(e.target.value)}
                  className="w-full p-2.5 bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl text-[#2E2A26] dark:text-[#F6EFE3]"
                  dir="ltr"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-[#E4D8C5] dark:border-[#203B70] flex justify-end gap-2">
              <button
                onClick={() => setTransferModal(false)}
                className="px-4 py-2 text-xs font-bold text-[#0A2A6B] dark:text-[#F6EFE3] bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl cursor-pointer"
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={handleExecuteTransfer}
                className="px-4 py-2 text-xs font-bold text-[#FFFDF8] bg-[#FF7A00] hover:bg-[#E66E00] rounded-xl cursor-pointer"
              >
                {t('inventory.dispatchTransfer')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
