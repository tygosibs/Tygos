/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Utensils,
  Search,
  Plus,
  Scale,
  X,
  Clock,
  Droplet,
  Package as PackageIcon,
  History,
} from 'lucide-react';
import { MOCK_MENU_ITEMS } from '../../data/mockData.ts';
import { MenuItem, ProductionDepartment } from '../../types/index.ts';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { useBusiness } from '../../context/BusinessContext.tsx';
import { RecipeVersion } from '../../domain/types.ts';

export const MenuRecipeModule: React.FC = () => {
  const { t, formatCurrency, language } = useI18n();
  const { activeRecipe, createRecipeVersion } = useBusiness();

  const [selectedDepartment, setSelectedDepartment] = useState<string>('All');
  const [selectedProduct, setSelectedProduct] = useState<MenuItem>(MOCK_MENU_ITEMS[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeVersionNumber, setActiveVersionNumber] = useState<number>(activeRecipe.activeVersionNumber);
  const [isNewVersionModalOpen, setIsNewVersionModalOpen] = useState(false);
  const [changeReason, setChangeReason] = useState('');
  const [newSellingPrice, setNewSellingPrice] = useState(44.5);
  const [activeTab, setActiveTab] = useState<'bom_table' | 'true_cost_breakdown' | 'version_history'>('bom_table');

  const isAr = language === 'ar';

  const departments: (ProductionDepartment | 'All')[] = [
    'All',
    'Grill',
    'Kitchen',
    'Bakery',
    'Pastry',
    'Bar',
    'Preparation',
  ];

  const filteredProducts = MOCK_MENU_ITEMS.filter((p) => {
    const matchesDept = selectedDepartment === 'All' || p.department === selectedDepartment;
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.barcode.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDept && matchesSearch;
  });

  const selectedVersion: RecipeVersion =
    activeRecipe.versions.find((v) => v.versionNumber === activeVersionNumber) ||
    activeRecipe.versions[activeRecipe.versions.length - 1];

  const breakdown = selectedVersion.costBreakdown;

  const handleCreateVersionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!changeReason.trim()) return;
    createRecipeVersion(activeRecipe.id, changeReason.trim(), newSellingPrice);
    setIsNewVersionModalOpen(false);
    setChangeReason('');
    setActiveVersionNumber(activeRecipe.versions.length + 1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[#0A2A6B] dark:text-[#F6EFE3]">
            {t('menu.title')}
          </h1>
          <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] mt-1">
            {isAr
              ? 'إدارة مكونات الأطباق، حساب التكلفة الفعلية للوجبة، ومتابعة تعديلات الأسعار والمقادير.'
              : 'Manage dish ingredients, true portion cost breakdown, and recipe updates.'}
          </p>
        </div>

        <button
          onClick={() => setIsNewVersionModalOpen(true)}
          className="px-4 py-2.5 text-xs font-bold rounded-xl bg-[#FF7A00] hover:bg-[#E66E00] text-[#FFFDF8] transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{isAr ? 'اعتماد تحديث جديد للوصفة' : 'Save New Recipe Update'}</span>
        </button>
      </div>

      {/* Production Department Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto p-2 bg-[#FFFDF8] dark:bg-[#12264E] rounded-2xl border border-[#E4D8C5] dark:border-[#203B70] shadow-xs">
        {departments.map((dept) => (
          <button
            key={dept}
            onClick={() => setSelectedDepartment(dept)}
            className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-colors whitespace-nowrap cursor-pointer ${
              selectedDepartment === dept
                ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                : 'text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3] hover:bg-[#F6EFE3] dark:hover:bg-[#071A3D]'
            }`}
          >
            {dept === 'All' ? t('menu.allStations') : dept}
          </button>
        ))}
      </div>

      {/* 2-Column Split: Product Catalog & Recipe Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Product Catalog */}
        <div className="lg:col-span-5 bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-4 shadow-xs space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#6B665E] dark:text-[#8A9AB8] absolute start-3 top-2.5" />
            <input
              type="text"
              placeholder={t('common.search')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full ps-9 pe-3 py-2 bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl text-xs text-[#2E2A26] dark:text-[#F6EFE3] placeholder-[#6B665E] focus:outline-none focus:border-[#0A2A6B]"
            />
          </div>

          <div className="space-y-2 max-h-[640px] overflow-y-auto pe-1">
            {filteredProducts.map((p) => {
              const isSelected = selectedProduct.id === p.id;
              return (
                <div
                  key={p.id}
                  onClick={() => setSelectedProduct(p)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-[#F6EFE3] dark:bg-[#071A3D] border-[#FF7A00] shadow-xs'
                      : 'bg-[#FFFDF8] dark:bg-[#12264E] border-[#E4D8C5] dark:border-[#203B70] hover:border-[#0A2A6B]'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                        {p.name}
                      </h4>
                      <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8]">
                        {p.category} · {p.department}
                      </p>
                    </div>
                    <span className="font-black text-xs text-[#FF7A00]" dir="ltr">
                      {formatCurrency(p.sellingPrice)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-[#E4D8C5] dark:border-[#203B70] text-[11px]">
                    <span className="text-[#6B665E] dark:text-[#8A9AB8]">
                      {isAr ? 'تكلفة الوصفة:' : 'Recipe Cost:'}{' '}
                      <strong className="text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">{formatCurrency(p.recipeCost)}</strong>
                    </span>
                    <span
                      className={`font-bold ${
                        p.foodCostPercentage <= 30
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-[#FF7A00]'
                      }`}
                    >
                      {t('menu.foodCost')} {p.foodCostPercentage}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Recipe Engine & True Cost Explorer */}
        <div className="lg:col-span-7 bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl p-5 shadow-xs space-y-5">
          {/* Header of Selected Item & Version Selector */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[#E4D8C5] dark:border-[#203B70]">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">
                  {selectedProduct.name}
                </h3>
                <span className="px-2 py-0.5 rounded-lg text-[10px] bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3] border border-[#E4D8C5] dark:border-[#203B70] font-bold" dir="ltr">
                  {selectedProduct.barcode}
                </span>
              </div>
              <p className="text-xs text-[#6B665E] dark:text-[#8A9AB8] mt-1">
                {selectedProduct.category} · {selectedProduct.department} · {t('common.unit')}: {selectedProduct.unit}
              </p>
            </div>

            {/* Revision Switcher */}
            <div className="flex items-center gap-1.5 p-1 bg-[#F6EFE3] dark:bg-[#071A3D] rounded-xl border border-[#E4D8C5] dark:border-[#203B70]">
              <History className="w-3.5 h-3.5 text-[#6B665E] dark:text-[#8A9AB8] ms-1" />
              {activeRecipe.versions.map((ver) => (
                <button
                  key={ver.versionNumber}
                  onClick={() => setActiveVersionNumber(ver.versionNumber)}
                  className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                    activeVersionNumber === ver.versionNumber
                      ? 'bg-[#0A2A6B] text-[#FFFDF8] dark:bg-[#F6EFE3] dark:text-[#0A2A6B]'
                      : 'text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3]'
                  }`}
                >
                  {isAr ? `تعديل ${ver.versionNumber}` : `Rev ${ver.versionNumber}`}
                </button>
              ))}
            </div>
          </div>

          {/* Version Metadata Tag */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs px-3.5 py-2.5 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70]">
            <span className="text-[#6B665E] dark:text-[#8A9AB8]">
              {isAr ? 'النسخة المعتمدة:' : 'Selected Revision:'}{' '}
              <strong className="text-[#0A2A6B] dark:text-[#F6EFE3]">{selectedVersion.versionLabel}</strong>
            </span>
            <span className="text-[#FF7A00] text-[11px] font-semibold">
              {selectedVersion.changeLogReason}
            </span>
          </div>

          {/* Financial Metrics Cards */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] text-center">
              <span className="text-[11px] font-semibold text-[#6B665E] dark:text-[#8A9AB8] block">{t('menu.sellingPrice')}</span>
              <span className="text-lg font-black text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                {formatCurrency(breakdown.currentSellingPrice)}
              </span>
              <span className="text-[10px] text-[#6B665E] dark:text-[#8A9AB8] block mt-0.5">
                {isAr ? 'سعر المنيو' : 'Menu Price'}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] text-center">
              <span className="text-[11px] font-semibold text-[#6B665E] dark:text-[#8A9AB8] block">
                {isAr ? 'التكلفة الشاملة للحصة' : 'Total Portion Cost'}
              </span>
              <span className="text-lg font-black text-[#FF7A00]" dir="ltr">
                {formatCurrency(breakdown.costPerPortion)}
              </span>
              <span className="text-[10px] text-[#6B665E] dark:text-[#8A9AB8] block mt-0.5">
                {isAr ? 'تشمل الخامات والعمالة والطاقة' : 'Incl. Labor & Utilities'}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] text-center">
              <span className="text-[11px] font-semibold text-[#6B665E] dark:text-[#8A9AB8] block">
                {t('menu.foodCost')}
              </span>
              <span className={`text-lg font-black ${breakdown.foodCostPercentage > 32 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                {breakdown.foodCostPercentage.toFixed(1)}%
              </span>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold block mt-0.5">
                {breakdown.grossMarginPercentage.toFixed(1)}% {t('menu.grossMargin')}
              </span>
            </div>
          </div>

          {/* Sub-tabs */}
          <div className="flex border-b border-[#E4D8C5] dark:border-[#203B70] gap-4 text-xs font-bold overflow-x-auto">
            <button
              onClick={() => setActiveTab('bom_table')}
              className={`pb-2.5 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'bom_table'
                  ? 'border-[#FF7A00] text-[#0A2A6B] dark:text-[#F6EFE3]'
                  : 'border-transparent text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3]'
              }`}
            >
              {isAr ? 'جدول مكونات الطبق' : 'Dish Ingredients'}
            </button>
            <button
              onClick={() => setActiveTab('true_cost_breakdown')}
              className={`pb-2.5 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'true_cost_breakdown'
                  ? 'border-[#FF7A00] text-[#0A2A6B] dark:text-[#F6EFE3]'
                  : 'border-transparent text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3]'
              }`}
            >
              {isAr ? 'تفصيل التكلفة الشاملة للوجبة' : 'Detailed Cost Breakdown'}
            </button>
            <button
              onClick={() => setActiveTab('version_history')}
              className={`pb-2.5 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'version_history'
                  ? 'border-[#FF7A00] text-[#0A2A6B] dark:text-[#F6EFE3]'
                  : 'border-transparent text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3]'
              }`}
            >
              {isAr ? 'سجل التعديلات السابقة' : 'Revision History'}
            </button>
          </div>

          {/* Tab 1: Ingredients Table */}
          {activeTab === 'bom_table' && (
            <div className="border border-[#E4D8C5] dark:border-[#203B70] rounded-xl overflow-hidden">
              <table className="w-full text-start text-xs">
                <thead className="bg-[#F6EFE3] dark:bg-[#071A3D] text-[#0A2A6B] dark:text-[#F6EFE3] border-b border-[#E4D8C5] dark:border-[#203B70] font-bold">
                  <tr>
                    <th className="py-2.5 px-3 text-start">{t('menu.ingredient')}</th>
                    <th className="py-2.5 px-3 text-end">{t('menu.qty')}</th>
                    <th className="py-2.5 px-3 text-start">{t('common.unit')}</th>
                    <th className="py-2.5 px-3 text-end">{isAr ? 'نسبة الفاقد' : 'Waste %'}</th>
                    <th className="py-2.5 px-3 text-end">{t('menu.portionCost')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4D8C5] dark:divide-[#203B70]">
                  {selectedVersion.ingredients.map((ing, idx) => (
                    <tr key={idx} className="hover:bg-[#F6EFE3]/60 dark:hover:bg-[#071A3D]/60">
                      <td className="py-2.5 px-3 font-bold text-[#0A2A6B] dark:text-[#F6EFE3] text-start">
                        {isAr ? ing.ingredientNameAr : ing.ingredientNameEn}
                      </td>
                      <td className="py-2.5 px-3 text-end text-[#2E2A26] dark:text-[#C9D2E8]" dir="ltr">
                        {ing.quantity}
                      </td>
                      <td className="py-2.5 px-3 text-[#6B665E] dark:text-[#8A9AB8] text-start">
                        {ing.unit}
                      </td>
                      <td className="py-2.5 px-3 text-end font-bold text-[#FF7A00]" dir="ltr">
                        {(ing.wastePercentage * 100).toFixed(0)}%
                      </td>
                      <td className="py-2.5 px-3 text-end font-bold text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                        {formatCurrency(ing.effectiveCost)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Tab 2: Detailed Cost Breakdown */}
          {activeTab === 'true_cost_breakdown' && (
            <div className="space-y-3 text-xs">
              <div className="p-4 rounded-xl bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] space-y-3">
                <div className="flex justify-between items-center text-[#2E2A26] dark:text-[#C9D2E8]">
                  <span className="flex items-center gap-2">
                    <Utensils className="w-3.5 h-3.5 text-[#FF7A00]" />
                    <span>{isAr ? '1. تكلفة المكونات الخام (شاملة الفاقد):' : '1. Net Raw Ingredients (incl. Trim):'}</span>
                  </span>
                  <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                    {formatCurrency(breakdown.rawIngredientsCost)}
                  </span>
                </div>

                <div className="flex justify-between items-center text-[#2E2A26] dark:text-[#C9D2E8]">
                  <span className="flex items-center gap-2">
                    <PackageIcon className="w-3.5 h-3.5 text-[#0A2A6B] dark:text-[#F6EFE3]" />
                    <span>{isAr ? '2. مواد التعبئة والتغليف:' : '2. Packaging & Containers:'}</span>
                  </span>
                  <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                    {formatCurrency(breakdown.packagingCost)}
                  </span>
                </div>

                <div className="flex justify-between items-center text-[#2E2A26] dark:text-[#C9D2E8]">
                  <span className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-[#0A2A6B] dark:text-[#F6EFE3]" />
                    <span>{isAr ? '3. العمالة المباشرة (15 دقيقة تحضير):' : '3. Direct Kitchen Labor (15 mins):'}</span>
                  </span>
                  <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                    {formatCurrency(breakdown.directLaborCost)}
                  </span>
                </div>

                <div className="flex justify-between items-center text-[#2E2A26] dark:text-[#C9D2E8]">
                  <span className="flex items-center gap-2">
                    <Droplet className="w-3.5 h-3.5 text-[#0A2A6B] dark:text-[#F6EFE3]" />
                    <span>{isAr ? '4. استهلاك المياه والكهرباء والغاز:' : '4. Water, Power & Cooking Gas:'}</span>
                  </span>
                  <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                    {formatCurrency(breakdown.utilitiesAllocation.water + breakdown.utilitiesAllocation.electricity + breakdown.utilitiesAllocation.gas)}
                  </span>
                </div>

                <div className="flex justify-between items-center text-[#2E2A26] dark:text-[#C9D2E8]">
                  <span className="flex items-center gap-2">
                    <Scale className="w-3.5 h-3.5 text-[#FF7A00]" />
                    <span>{isAr ? '5. مواد النظافة والتشغيل للمطبخ:' : '5. Kitchen Consumables & Cleaning:'}</span>
                  </span>
                  <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                    {formatCurrency(breakdown.consumablesCost)}
                  </span>
                </div>

                <div className="pt-2.5 border-t border-[#E4D8C5] dark:border-[#203B70] flex justify-between items-center text-sm font-black text-[#0A2A6B] dark:text-[#F6EFE3]">
                  <span>{isAr ? 'إجمالي التكلفة الفعلية للوجبة:' : 'Total Portion Cost:'}</span>
                  <span className="text-[#FF7A00] text-base" dir="ltr">
                    {formatCurrency(breakdown.costPerPortion)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Revision History Log */}
          {activeTab === 'version_history' && (
            <div className="space-y-2 text-xs">
              {activeRecipe.versions.map((v) => (
                <div
                  key={v.versionNumber}
                  className="p-3.5 bg-[#F6EFE3] dark:bg-[#071A3D] rounded-xl border border-[#E4D8C5] dark:border-[#203B70] flex items-center justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#0A2A6B] dark:text-[#F6EFE3]">{v.versionLabel}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-lg font-bold bg-[#FFFDF8] dark:bg-[#12264E] text-[#0A2A6B] dark:text-[#F6EFE3] border border-[#E4D8C5] dark:border-[#203B70]">
                        {v.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#6B665E] dark:text-[#8A9AB8] mt-0.5">{v.changeLogReason}</p>
                    <span className="text-[10px] text-[#6B665E] dark:text-[#8A9AB8]">
                      {isAr ? 'بواسطة:' : 'By:'} {v.authorUsername} · {v.effectiveFrom}
                    </span>
                  </div>

                  <div className="text-end">
                    <span className="font-black text-[#0A2A6B] dark:text-[#F6EFE3]" dir="ltr">
                      {formatCurrency(v.costBreakdown.costPerPortion)}
                    </span>
                    <span className="block text-[10px] text-[#6B665E] dark:text-[#8A9AB8]">
                      {isAr ? 'تكلفة الحصة' : 'Portion Cost'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* New Version Modal */}
      {isNewVersionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071A3D]/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-md bg-[#FFFDF8] dark:bg-[#12264E] border border-[#E4D8C5] dark:border-[#203B70] rounded-2xl shadow-2xl p-5 text-[#2E2A26] dark:text-[#C9D2E8] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E4D8C5] dark:border-[#203B70]">
              <h3 className="font-bold text-sm text-[#0A2A6B] dark:text-[#F6EFE3]">
                {isAr ? 'اعتماد تحديث جديد للوصفة' : 'Save New Recipe Revision'}
              </h3>
              <button
                onClick={() => setIsNewVersionModalOpen(false)}
                className="text-[#6B665E] dark:text-[#8A9AB8] hover:text-[#0A2A6B] dark:hover:text-[#F6EFE3] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateVersionSubmit} className="space-y-3 text-xs">
              <div>
                <label className="text-[11px] text-[#0A2A6B] dark:text-[#F6EFE3] block mb-1 font-bold">
                  {isAr ? 'سبب التعديل والتحديث:' : 'Reason for Update:'}
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder={
                    isAr
                      ? 'مثال: تحديث أسعار اللحوم الأخير وتعديل وزن الحصة...'
                      : 'e.g. Updated supplier meat prices and adjusted portion size...'
                  }
                  value={changeReason}
                  onChange={(e) => setChangeReason(e.target.value)}
                  className="w-full p-2.5 bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl text-[#2E2A26] dark:text-[#F6EFE3] text-xs focus:outline-none focus:border-[#0A2A6B]"
                />
              </div>

              <div>
                <label className="text-[11px] text-[#0A2A6B] dark:text-[#F6EFE3] block mb-1 font-bold">
                  {isAr ? 'سعر البيع المقترح في المنيو:' : 'Proposed Menu Price:'}
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={newSellingPrice}
                  onChange={(e) => setNewSellingPrice(Number(e.target.value))}
                  className="w-full p-2.5 bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] rounded-xl text-[#0A2A6B] dark:text-[#F6EFE3] font-bold"
                />
              </div>

              <div className="p-3 bg-[#FFF5EC] dark:bg-[#2A1B12] border border-[#FF7A00]/40 rounded-xl text-[11px] text-[#2E2A26] dark:text-[#F6EFE3]">
                {isAr
                  ? 'سيتم الاحتفاظ بسجل النسخ السابقة للرجوع إليها عند مراجعة تقارير التكاليف التاريخية.'
                  : 'Previous recipe records stay saved for historical cost comparison.'}
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-[#FF7A00] hover:bg-[#E66E00] text-[#FFFDF8] rounded-xl font-bold cursor-pointer"
                >
                  {isAr ? 'اعتماد وحفظ التحديث' : 'Approve & Save'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsNewVersionModalOpen(false)}
                  className="px-4 py-2.5 bg-[#F6EFE3] dark:bg-[#071A3D] border border-[#E4D8C5] dark:border-[#203B70] text-[#0A2A6B] dark:text-[#F6EFE3] rounded-xl font-bold cursor-pointer"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
