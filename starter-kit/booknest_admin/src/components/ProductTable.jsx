import ProductRow from './ProductRow.jsx';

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
