/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  CheckCircle,
  Search,
} from 'lucide-react';
import { MOCK_PURCHASE_ORDERS, MOCK_SUPPLIERS } from '../../data/mockData.ts';
import { PurchaseOrder } from '../../types/index.ts';
import { useI18n } from '../../i18n/I18nContext.tsx';

export const PurchasingModule: React.FC = () => {
  const { t, formatCurrency, language } = useI18n();
  const isAr = language === 'ar';
  const [activeTab, setActiveTab] = useState<'orders' | 'suppliers'>('orders');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPO, setSelectedPO] = useState<PurchaseOrder>(MOCK_PURCHASE_ORDERS[0]);

  const filteredPOs = MOCK_PURCHASE_ORDERS.filter((po) =>
    po.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    po.supplierName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredSuppliers = MOCK_SUPPLIERS.filter((s) =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const steps = isAr
    ? ['طلب احتياج', 'اعتماد الطلب', 'إرسال للمورد', 'استلام البضاعة', 'مراجعة الفاتورة', 'سداد المورد']
    : ['Requisition', 'PO Approval', 'Supplier Issue', 'Receiving', 'Invoice Match', 'Payment'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[#0A2A6B] dark:text-[#F6EFE3]">
            {t('purchasing.title')}
          </h1>
          <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] mt-1">
            {t('purchasing.subtitle')}
          </p>
        </div>

        <div className="flex p-1 bg-[#F6EFE3] dark:bg-[#071A3D] rounded-xl border border-[#E4D8C5] dark:border-[#203B70] self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                : 'text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3]'
            }`}
          >
            {t('purchasing.poPipeline')}
          </button>
          <button
            onClick={() => setActiveTab('suppliers')}
            className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
              activeTab === 'suppliers'
                ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                : 'text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3]'
            }`}
          >
            {t('purchasing.approvedSuppliers')}
          </button>
        </div>
      </div>

      {/* Procurement Lifecycle Card */}
      <div className="p-4 bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl shadow-xs">
        <span className="text-xs font-bold text-[#0A2A6B] dark:text-[#F6EFE3] block mb-3">
          {t('purchasing.matchVerified')}
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-xs text-center">
          {steps.map((label, idx) => (
            <div key={idx} className="p-2.5 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70]">
              <span className="text-[11px] text-[#FF7A00] font-black block">{idx + 1}</span>
              <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {activeTab === 'orders' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Purchase Orders Table */}
          <div className="lg:col-span-8 bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl shadow-xs overflow-hidden">
            <div className="p-4 border-b border-[#E4D8C5] dark:border-[#203B70] flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                {t('purchasing.poPipeline')}
              </h3>
              <div className="relative w-48">
                <Search className="w-3.5 h-3.5 text-[#6B665E] dark:text-[#8A9AB8] absolute start-2.5 top-2.5" />
                <input
                  type="text"
                  placeholder={t('common.search')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full ps-8 pe-2.5 py-1.5 text-xs bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl text-[#2E2A26] dark:text-[#F6EFE3]"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-start text-xs">
                <thead className="bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3] border-b border-[#E4D8C5] dark:border-[#203B70] font-bold">
                  <tr>
                    <th className="py-3 px-4 text-start">{t('purchasing.orderNumber')}</th>
                    <th className="py-3 px-4 text-start">{t('purchasing.vendor')}</th>
                    <th className="py-3 px-3 text-start">{t('purchasing.deliveryDate')}</th>
                    <th className="py-3 px-3 text-end">{t('common.quantity')}</th>
                    <th className="py-3 px-3 text-end">{t('common.total')}</th>
                    <th className="py-3 px-4 text-center">{t('common.status')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4D8C5] dark:divide-[#203B70]">
                  {filteredPOs.map((po) => {
                    const isSelected = selectedPO.id === po.id;
                    return (
                      <tr
                        key={po.id}
                        onClick={() => setSelectedPO(po)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-[#F6EFE3] dark:bg-[#071A3D]'
                            : 'hover:bg-[#F6EFE3]/60 dark:hover:bg-[#071A3D]/60'
                        }`}
                      >
                        <td className="py-3 px-4 font-bold text-[#0A2A6B] dark:text-[#F6EFE3] text-start" dir="ltr">
                          {po.orderNumber}
                        </td>
                        <td className="py-3 px-4 font-bold text-[#2E2A26] dark:text-[#F6EFE3] text-start">
                          {po.supplierName}
                        </td>
                        <td className="py-3 px-3 text-[#6B665E] dark:text-[#8A9AB8] text-start" dir="ltr">
                          {po.deliveryDate}
                        </td>
                        <td className="py-3 px-3 text-end text-[#2E2A26] dark:text-[#C9D2E8]">
                          {po.itemsCount}
                        </td>
                        <td className="py-3 px-3 text-end font-bold text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                          {formatCurrency(po.totalAmount)}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                              po.status === 'paid'
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                : po.status === 'approved'
                                ? 'bg-[#0A2A6B]/10 text-[#0A2A6B] dark:bg-[#F6EFE3]/15 dark:text-[#F6EFE3]'
                                : 'bg-[#FFF5EC] dark:bg-[#2A1B12] text-[#FF7A00]'
                            }`}
                          >
                            {po.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Selected PO Details Card */}
          <div className="lg:col-span-4 bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E4D8C5] dark:border-[#203B70]">
              <div>
                <h3 className="text-sm font-bold text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                  {selectedPO.orderNumber}
                </h3>
                <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8]" dir="ltr">
                  {selectedPO.issueDate}
                </p>
              </div>
              <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-[#FFF5EC] dark:bg-[#2A1B12] text-[#FF7A00] border border-[#FF7A00]/40">
                {selectedPO.status}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="p-3.5 bg-[#F6EFE3] dark:bg-[#071A3D] rounded-xl border border-[#E4D8C5] dark:border-[#203B70]">
                <span className="text-[#6B665E] dark:text-[#8A9AB8] block text-[10px] font-bold">{t('purchasing.vendor')}</span>
                <span className="text-sm font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {selectedPO.supplierName}
                </span>
                <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] mt-1">
                  {t('purchasing.deliveryDate')}: <span dir="ltr">{selectedPO.deliveryDate}</span>
                </p>
              </div>

              <div className="p-3.5 bg-[#F6EFE3] dark:bg-[#071A3D] rounded-xl border border-[#E4D8C5] dark:border-[#203B70] flex justify-between items-center">
                <span className="text-[#6B665E] dark:text-[#8A9AB8] font-bold">{t('common.total')}</span>
                <span className="text-lg font-black text-[#FF7A00]" dir="ltr">
                  {formatCurrency(selectedPO.totalAmount)}
                </span>
              </div>
            </div>

            <div className="pt-2">
              <span className="text-[11px] font-bold text-[#0A2A6B] dark:text-[#F6EFE3] block mb-2">
                {t('purchasing.matchVerified')}
              </span>
              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] text-[#2E2A26] dark:text-[#C9D2E8]">
                  <span>1. {isAr ? 'أمر الشراء المعتمد' : 'Approved Purchase Order'}</span>
                  <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] text-[#2E2A26] dark:text-[#C9D2E8]">
                  <span>2. {isAr ? 'إذن الاستلام بالمخزن' : 'Warehouse Receiving Slip'}</span>
                  <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] text-[#2E2A26] dark:text-[#C9D2E8]">
                  <span>3. {isAr ? 'فاتورة المورد الضريبية' : 'Supplier Invoice'}</span>
                  <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Approved Suppliers Table */
        <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl shadow-xs overflow-hidden">
          <div className="p-4 border-b border-[#E4D8C5] dark:border-[#203B70] flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
              {t('purchasing.approvedSuppliers')}
            </h3>
            <span className="text-xs text-[#6B665E] dark:text-[#8A9AB8]">
              {filteredSuppliers.length} {isAr ? 'مورد' : 'vendors'}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3] border-b border-[#E4D8C5] dark:border-[#203B70] font-bold">
                <tr>
                  <th className="py-3 px-4 text-start">{t('admin.tableCode')}</th>
                  <th className="py-3 px-4 text-start">{t('purchasing.vendor')}</th>
                  <th className="py-3 px-4 text-start">{t('admin.tableType')}</th>
                  <th className="py-3 px-4 text-start">{t('registration.primaryPhone')}</th>
                  <th className="py-3 px-3 text-start">{isAr ? 'التقييم' : 'Rating'}</th>
                  <th className="py-3 px-3 text-start">{isAr ? 'شروط السداد' : 'Terms'}</th>
                  <th className="py-3 px-4 text-end">{t('purchasing.balanceDue')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4D8C5] dark:divide-[#203B70]">
                {filteredSuppliers.map((s) => (
                  <tr key={s.id} className="hover:bg-[#F6EFE3]/60 dark:hover:bg-[#071A3D]/60">
                    <td className="py-3 px-4 font-bold text-[#0A2A6B] dark:text-[#F6EFE3] text-start" dir="ltr">
                      {s.code}
                    </td>
                    <td className="py-3 px-4 font-bold text-[#2E2A26] dark:text-[#F6EFE3] text-start">
                      {s.name}
                    </td>
                    <td className="py-3 px-4 text-[#6B665E] dark:text-[#8A9AB8] text-start">
                      {s.category}
                    </td>
                    <td className="py-3 px-4 text-[#2E2A26] dark:text-[#C9D2E8] text-start" dir="ltr">
                      {s.contactPerson} ({s.phone})
                    </td>
                    <td className="py-3 px-3 font-bold text-[#FF7A00] text-start">
                      ★ {s.rating}
                    </td>
                    <td className="py-3 px-3 text-[#6B665E] dark:text-[#8A9AB8] text-start">
                      {s.paymentTerms}
                    </td>
                    <td className="py-3 px-4 text-end font-bold text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                      {formatCurrency(s.balanceDue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
