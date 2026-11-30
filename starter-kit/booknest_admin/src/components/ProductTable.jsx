import { Link } from 'react-router-dom';

const categoryNames = {
  novel: 'Văn học',
  comic: 'Truyện tranh',
  skill: 'Kỹ năng',
  science: 'Khoa học',
  kids: 'Thiếu nhi',
};

function getCategoryName(categoryId) {
  if (categoryNames[categoryId]) {
    return categoryNames[categoryId];
  }
  return categoryId;
}

function ProductRow({ product, onDelete }) {
  let stockDisplay = product.stock;
  if (Number(product.stock) === 0) {
    stockDisplay = <span className="out-of-stock">Hết sách</span>;
  }

  let statusText = 'Ngừng phát hành';
  let statusClass = 'status-inactive';
  if (product.status === 'active') {
    statusText = 'Đang phát hành';
    statusClass = 'status-active';
  }

  return (
    <tr data-testid="product-row">
      <td data-label="Tên sản phẩm" className="product-name">{product.name}</td>
      <td data-label="SKU" className="sku">{product.sku}</td>
      <td data-label="Danh mục">{getCategoryName(product.category)}</td>
      <td data-label="Giá">{Number(product.price).toLocaleString('vi-VN')} ₫</td>
      <td data-label="Tồn kho">{stockDisplay}</td>
      <td data-label="Trạng thái">
        <span className={'status-badge ' + statusClass} data-testid="product-status">
          {statusText}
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
            onClick={function () {
              onDelete(product);
            }}
          >
            Xoá
          </button>
        </div>
      </td>
    </tr>
  );
}

export default function ProductTable({ products, onDelete }) {
  return (
    <div className="table-card">
      <table className="product-table">
        <thead>
          <tr>
            <th>Tên sản phẩm</th>
            <th>SKU</th>
            <th>Danh mục</th>
            <th>Giá</th>
            <th>Tồn kho</th>
            <th>Trạng thái</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {products.map(function (product) {
            return (
              <ProductRow
                key={product.id}
                product={product}
                onDelete={onDelete}
              />
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
