import DeleteButton from "./DeleteButton";
import "./styles/ImageManager.css";

export default function ImageManager({
  productId,
  images,
  removeAction,
  coverAction,
}) {
  if (images.length === 0) {
    return <p className="imageManager__empty">Izdelek še nima slik.</p>;
  }

  return (
    <ul className="imageManager">
      {images.map((img, index) => (
        <li key={img.id} className="imageManager__item">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img.thumbPath} alt="" className="imageManager__thumb" />

          {index === 0 ? (
            <span className="imageManager__cover">Naslovna</span>
          ) : (
            <form action={coverAction}>
              <input type="hidden" name="productId" value={productId} />
              <input type="hidden" name="imageId" value={img.id} />
              <button type="submit" className="imageManager__coverButton">
                Naredi naslovno
              </button>
            </form>
          )}

          <DeleteButton id={img.id} title="to sliko" action={removeAction} />
        </li>
      ))}
    </ul>
  );
}