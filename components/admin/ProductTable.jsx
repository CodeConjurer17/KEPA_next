import Link from "next/link";
import StockBadge from "../ui/StockBadge";
import DeleteButton from "./DeleteButton";
import "./styles/ProductTable.css";

function formatPrice(value) {
  return `€${value.toFixed(2)}`;
}

export default function ProductTable({ products, deleteAction }) {
  if (products.length === 0) {
    return <p className="productTable__empty">Trgovina je še prazna.</p>;
  }

  return (
    <div className="productTable__wrap">
      <table className="productTable">
        <thead>
          <tr>
            <th>Slika</th>
            <th>Naziv</th>
            <th>Vrsta</th>
            <th>Cena</th>
            <th>Zaloga</th>
            <th aria-label="Dejanja" />
          </tr>
        </thead>
        <tbody>
          {products.map((p) => {
            const cover = p.imageList[0]?.thumbPath;
            return (
              <tr key={p.id}>
                <td>
                  {cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={cover} alt="" className="productTable__thumb" />
                  ) : (
                    <span className="productTable__noImage">Brez slike</span>
                  )}
                </td>
                <td>{p.title}</td>
                <td>{p.type}</td>
                <td>
                  {p.oldPrice ? (
                    <>
                      <s className="productTable__oldPrice">{formatPrice(p.oldPrice)}</s>{" "}
                    </>
                  ) : null}
                  {formatPrice(p.price)}
                </td>
                <td>
                  <StockBadge stock={p.stock} madeToOrder={p.madeToOrder} />
                </td>
                <td>
                  <div className="productTable__actions">
                    <Link href={`/admin/izdelki/${p.id}`} className="productTable__edit">
                      Uredi
                    </Link>
                    <DeleteButton id={p.id} title={p.title} action={deleteAction} />
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}