import React from 'react';
import {
  LayoutDashboard,
  ReceiptText,
  Users,
  Package,
  Banknote,
  FileText,
  UsersRound,
  ShoppingCart,
  BookCopy,
  FileCog,
  Settings,
  FilePlus,
  FileSearch,
  ClipboardList,
  PlusCircle,
  RefreshCcw,
  CircleDollarSign,
  Undo2,
  UserPlus,
  Contact,
  Boxes,
  Warehouse,
  ClipboardCheck,
  DollarSign,
  Truck,
  Wallet,
  Receipt,
  RotateCcw,
  FileMinus,
  Landmark,
  WalletCards,
  FileSignature,
  BookText,
  Library,
  Building,
  Archive,
  UserCog,
  AreaChart,
  Activity,
  Printer,
  Mail,
  FileCheck2,
  FolderKanban,
  Repeat,
  User,
  Settings2,
  CreditCard,
  Hash,
  Percent,
  AppWindow,
  Palette,
  Code,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type SubLink = {
  href: string;
  label: string;
  icon: React.ReactElement<React.ComponentProps<LucideIcon>>;
};

export type NavLink = {
  href: string;
  label: string;
  icon: React.ReactElement<React.ComponentProps<LucideIcon>>;
  subLinks?: SubLink[];
};

export const navLinks: NavLink[] = [
  {
    href: '/',
    label: 'لوحة التحكم',
    icon: <LayoutDashboard />,
  },
  {
    href: '/sales',
    label: 'المبيعات',
    icon: <ReceiptText />,
    subLinks: [
      {
        href: '/sales/invoices',
        label: 'إدارة الفواتير',
        icon: <FileSearch />,
      },
      {
        href: '/sales/invoices/new',
        label: 'إنشاء فاتورة',
        icon: <FilePlus />,
      },
      {
        href: '/sales/quotes',
        label: 'إدارة عروض الأسعار',
        icon: <ClipboardList />,
      },
      {
        href: '/sales/quotes/new',
        label: 'إنشاء عرض سعر',
        icon: <PlusCircle />,
      },
      {
        href: '/sales/credit-notes',
        label: 'إشعارات دائنة',
        icon: <Undo2 />,
      },
      {
        href: '/sales/recurring-invoices',
        label: 'الفواتير الدورية',
        icon: <RefreshCcw />,
      },
      {
        href: '/sales/payments',
        label: 'مدفوعات العملاء',
        icon: <CircleDollarSign />,
      },
      {
        href: '/sales/settings',
        label: 'إعدادات المبيعات',
        icon: <Settings />,
      },
    ],
  },
  {
    href: '/purchases',
    label: 'المشتريات',
    icon: <ShoppingCart />,
    subLinks: [
      {
        href: '/purchases/invoices',
        label: 'فواتير الشراء',
        icon: <Receipt />,
      },
      {
        href: '/purchases/returns',
        label: 'مرتجعات المشتريات',
        icon: <RotateCcw />,
      },
      {
        href: '/purchases/debit-notes',
        label: 'إشعارات مدينة',
        icon: <FileMinus />,
      },
      {
        href: '/purchases/suppliers',
        label: 'إدارة الموردين',
        icon: <Truck />,
      },
      {
        href: '/purchases/payments',
        label: 'مدفوعات الموردين',
        icon: <Wallet />,
      },
      {
        href: '/purchases/invoice-settings',
        label: 'إعدادات فواتير الشراء',
        icon: <FileCog />,
      },
      {
        href: '/purchases/supplier-settings',
        label: 'إعدادات الموردين',
        icon: <Settings />,
      },
    ],
  },
   {
    href: '/products',
    label: 'المنتجات',
    icon: <Package />,
    subLinks: [
      {
        href: '/inventory/products-services',
        label: 'المنتجات والخدمات',
        icon: <Boxes />,
      },
      {
        href: '/inventory/price-lists',
        label: 'قوائم الأسعار',
        icon: <DollarSign />,
      },
      {
        href: '/inventory/product-settings',
        label: 'إعدادات المنتجات',
        icon: <FileCog />,
      },
    ],
  },
  {
    href: '/customers',
    label: 'العملاء',
    icon: <Users />,
    subLinks: [
      {
        href: '/customers/manage',
        label: 'إدارة العملاء',
        icon: <Users />,
      },
      {
        href: '/customers/new',
        label: 'إضافة عميل جديد',
        icon: <UserPlus />,
      },
      {
        href: '/customers/contact-list',
        label: 'قائمة الاتصال',
        icon: <Contact />,
      },
      {
        href: '/customers/settings',
        label: 'إعدادات العميل',
        icon: <Settings />,
      },
    ],
  },
  {
    href: '/inventory',
    label: 'المخزون',
    icon: <Warehouse />,
    subLinks: [
      {
        href: '/inventory/warehouse-receipts',
        label: 'إدارة الإذون المخزنية',
        icon: <FileSignature />,
      },
      {
        href: '/inventory/warehouses',
        label: 'المستودعات',
        icon: <Warehouse />,
      },
      {
        href: '/inventory/stocktaking',
        label: 'إدارة الجرد',
        icon: <ClipboardCheck />,
      },
      {
        href: '/inventory/settings',
        label: 'إعدادات المخزون',
        icon: <Settings />,
      }
    ],
  },
  {
    href: '/finance',
    label: 'المالية',
    icon: <Landmark />,
    subLinks: [
      {
        href: '/finance/expenses',
        label: 'المصروفات',
        icon: <Banknote />,
      },
      {
        href: '/finance/receipt-vouchers',
        label: 'سندات القبض',
        icon: <FileText />,
      },
      {
        href: '/finance/safes-bank-accounts',
        label: 'خزائن وحسابات بنكية',
        icon: <WalletCards />,
      },
      {
        href: '/finance/settings',
        label: 'إعدادات المالية',
        icon: <Settings />,
      },
    ],
  },
  {
    href: '/general-ledger',
    label: 'الحسابات العامة',
    icon: <BookCopy />,
    subLinks: [
        {
            href: '/general-ledger/journal-entries',
            label: 'القيود اليومية',
            icon: <BookText />,
        },
        {
            href: '/general-ledger/new-entry',
            label: 'إضافة قيد',
            icon: <PlusCircle />,
        },
        {
            href: '/general-ledger/chart-of-accounts',
            label: 'دليل الحسابات',
            icon: <Library />,
        },
        {
            href: '/general-ledger/cost-centers',
            label: 'مراكز التكلفة',
            icon: <Building />,
        },
        {
            href: '/general-ledger/assets',
            label: 'الأصول',
            icon: <Archive />,
        },
        {
            href: '/general-ledger/settings',
            label: 'إعدادات الحسابات',
            icon: <Settings />,
        },
    ]
  },
  {
    href: '/employees',
    label: 'الموظفين',
    icon: <UsersRound />,
    subLinks: [
      {
        href: '/employees/manage',
        label: 'إدارة الموظفين',
        icon: <Users />,
      },
      {
        href: '/employees/roles',
        label: 'إدارة أدوار الموظفين',
        icon: <UserCog />,
      },
      {
        href: '/employees/settings',
        label: 'الإعدادات',
        icon: <Settings />,
      },
    ],
  },
  {
    href: '/reports',
    label: 'التقارير',
    icon: <AreaChart />,
    subLinks: [
      {
        href: '/reports/sales',
        label: 'تقارير المبيعات',
        icon: <ReceiptText />,
      },
      {
        href: '/reports/purchases',
        label: 'تقارير المشتريات',
        icon: <ShoppingCart />,
      },
      {
        href: '/reports/general-ledger',
        label: 'تقارير الحسابات العامة',
        icon: <BookCopy />,
      },
      {
        href: '/reports/customers',
        label: 'تقارير العملاء',
        icon: <Users />,
      },
      {
        href: '/reports/inventory',
        label: 'تقارير المخزون',
        icon: <Package />,
      },
      {
        href: '/reports/activity-log',
        label: 'سجل النشاطات',
        icon: <Activity />,
      },
    ],
  },
  {
    href: '/templates',
    label: 'القوالب',
    icon: <FileCog />,
    subLinks: [
      {
        href: '/templates/print-templates',
        label: 'قوالب للطباعة',
        icon: <Printer />,
      },
      {
        href: '/templates/invoice-templates',
        label: 'قوالب الفواتير الجاهزة',
        icon: <FileText />,
      },
      {
        href: '/templates/email-templates',
        label: 'قوالب البريد الإلكتروني',
        icon: <Mail />,
      },
      {
        href: '/templates/terms-conditions',
        label: 'الشروط والأحكام',
        icon: <FileCheck2 />,
      },
      {
        href: '/templates/file-management',
        label: 'إدارة الملفات والمستندات',
        icon: <FolderKanban />,
      },
      {
        href: '/templates/automation-rules',
        label: 'قواعد الإرسال الآلي',
        icon: <Repeat />,
      },
    ]
  },
  {
    href: '/settings',
    label: 'الإعدادات',
    icon: <Settings />,
    subLinks: [
      { href: '/settings/account-info', label: 'معلومات الحساب', icon: <User /> },
      { href: '/settings/account', label: 'إعدادات الحساب', icon: <Settings2 /> },
      { href: '/settings/smtp', label: 'إعدادات الـ SMTP', icon: <Mail /> },
      { href: '/settings/payment-methods', label: 'طرق الدفع', icon: <CreditCard /> },
      { href: '/settings/numbering', label: 'إعدادات الترقيم', icon: <Hash /> },
      { href: '/settings/tax', label: 'إعدادات الضرائب', icon: <Percent /> },
      { href: '/settings/apps', label: 'إدارة التطبيقات', icon: <AppWindow /> },
      { href: '/settings/branding', label: 'شعار وألوان النظام', icon: <Palette /> },
      { href: '/settings/api', label: 'API', icon: <Code /> },
    ]
  },
];
