import ModernAccountsModule, {
  ExpenseSectorItem,
  ExpenseVoucherItem,
  IncomeSectorItem,
  IncomeVoucherItem
} from "./ModernAccountsModule";

export type ExpenseSector = ExpenseSectorItem;
export type ExpenseVoucher = ExpenseVoucherItem;
export type IncomeSector = IncomeSectorItem;
export type IncomeVoucher = IncomeVoucherItem;

export { default as ModernAccountsModule } from "./ModernAccountsModule";
export default ModernAccountsModule;
