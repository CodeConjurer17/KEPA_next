import { getStockLabel, getStockStatus } from "@/lib/stock";
import "./styles/StockBadge.css";

export default function StockBadge({ stock, madeToOrder }) {
  const info = { stock, madeToOrder };
  const status = getStockStatus(info);

  return (
    <span className={`stockBadge stockBadge--${status}`}>
      {getStockLabel(info)}
    </span>
  );
}