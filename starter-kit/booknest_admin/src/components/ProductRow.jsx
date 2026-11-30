import { Link } from 'react-router-dom';
import { categoryNames } from '../data/sample.js';

function getCategoryName(category) {
  if (typeof category === 'object' && category !== null) {
    return category.name || category.id;
  }
  return categoryNames[category] || category;
}

export default function ProductRow({ product, onDelete }) {
  const stockDisplay = Number(product.stock) === 0
    ? <span className="out-of-stock">Hết sách</span>
    : product.stock;
  const isActive = product.status === 'active';

  return (
    <tr data-testid="product-row">
      <td data-label="Tên" className="product-name">{product.name}</td>
      <td data-label="SKU" className="sku">{product.sku}</td>
      <td data-label="Danh mục">{getCategoryName(product.category)}</td>
      <td data-label="Giá">{Number(product.price).toLocaleString('vi-VN')} ₫</td>
      <td data-label="Tồn kho">{stockDisplay}</td>
      <td data-label="Trạng thái">
        <span
          className={'status-badge ' + (isActive ? 'status-active' : 'status-inactive')}
          data-testid="product-status"
        >
          {isActive ? 'Đang phát hành' : 'Ngừng phát hành'}
        </span>
      </td>
      <td data-label="Thao tác">
        <div className="row-actions">
          <Link
            className="button button-small button-secondary"
            data-testid="edit-button"
            to={'/products/' + product.id + '/edit'}
          >
            Sửa
          </Link>
          <button
            className="button button-small button-delete"
            data-testid="delete-button"
            type="button"
            onClick={() => onDelete(product)}
          >
            Xoá
          </button>
        </div>
      </td>
    </tr>
  );
}
