import { useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import api from './api/axiosClient.js';
import ProductForm from './components/ProductForm.jsx';
import ProductTable from './components/ProductTable.jsx';

function ProductList({ toast, setToast }) {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [reloadNumber, setReloadNumber] = useState(0);
  const [productToDelete, setProductToDelete] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  // Tải lại danh sách khi mở trang hoặc khi bấm nút thử lại.
  useEffect(() => {
    async function loadProducts() {
      setIsLoading(true);
      setErrorMessage('');

      try {
        const response = await api.get('/products', {
          params: { page: 1, limit: 8 },
        });
        setProducts(response.data.data);
      } catch (error) {
        if (error.response && error.response.data && error.response.data.message) {
          setErrorMessage(error.response.data.message);
        } else if (error.message) {
          setErrorMessage(error.message);
        } else {
          setErrorMessage('Không thể tải danh sách sản phẩm.');
        }
      } finally {
        setIsLoading(false);
      }
    }

    loadProducts();
  }, [reloadNumber]);

  // Tự ẩn thông báo sau một lúc.
  useEffect(() => {
    if (toast === '') return undefined;

    const timer = window.setTimeout(function () {
      setToast('');
    }, 3500);

    return function () {
      window.clearTimeout(timer);
    };
  }, [toast, setToast]);

  async function deleteProduct() {
    if (productToDelete === null || isDeleting) return;

    setIsDeleting(true);
    setDeleteError('');

    try {
      await api.delete('/products/' + productToDelete.id);

      const remainingProducts = products.filter(function (product) {
        return product.id !== productToDelete.id;
      });

      setProducts(remainingProducts);
      setProductToDelete(null);
      setToast('Đã xoá sản phẩm');
    } catch (error) {
      if (error.response && error.response.data && error.response.data.message) {
        setDeleteError(error.response.data.message);
      } else if (error.message) {
        setDeleteError(error.message);
      } else {
        setDeleteError('Không thể xoá sản phẩm.');
      }
    } finally {
      setIsDeleting(false);
    }
  }

  function cancelDelete() {
    setProductToDelete(null);
    setDeleteError('');
  }

  return (
    <>
      <header className="topbar">
        <Link className="brand" to="/products">BookNest Admin</Link>
      </header>

      <main className="page">
        <div className="page-heading">
          <div>
            <p className="eyebrow">QUẢN LÝ KHO SÁCH</p>
            <h1>Danh sách sản phẩm</h1>
          </div>

          <Link className="button button-primary" data-testid="add-button" to="/products/new">
            <span aria-hidden="true">+</span> Thêm sản phẩm
          </Link>
        </div>

        {toast !== '' && <div className="toast" role="status">{toast}</div>}

        {isLoading && (
          <div className="state-message" data-testid="loading">
            Đang tải sản phẩm...
          </div>
        )}

        {!isLoading && errorMessage !== '' && (
          <div className="error-panel" data-testid="error-message" role="alert">
            <p>{errorMessage}</p>
            <button
              className="button button-secondary"
              data-testid="retry-button"
              onClick={function () {
                setReloadNumber(reloadNumber + 1);
              }}
            >
              Thử lại
            </button>
          </div>
        )}

        {!isLoading && errorMessage === '' && products.length === 0 && (
          <div className="state-message empty-state" data-testid="empty-state">
            Chưa có sản phẩm nào.
          </div>
        )}

        {!isLoading && errorMessage === '' && products.length > 0 && (
          <ProductTable products={products} onDelete={setProductToDelete} />
        )}
      </main>

      {productToDelete !== null && (
        <div className="dialog-backdrop">
          <section
            className="confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            data-testid="confirm-dialog"
          >
            <h2 id="confirm-title">Xoá sản phẩm?</h2>
            <p>Bạn có chắc muốn xoá “{productToDelete.name}” không?</p>

            {deleteError !== '' && <p className="form-error" role="alert">{deleteError}</p>}

            <div className="dialog-actions">
              <button
                className="button button-secondary"
                data-testid="confirm-no"
                disabled={isDeleting}
                onClick={cancelDelete}
              >
                Huỷ
              </button>
              <button
                className="button button-danger"
                data-testid="confirm-yes"
                disabled={isDeleting}
                onClick={deleteProduct}
              >
                {isDeleting ? 'Đang xoá...' : 'Đồng ý'}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}

function AppRoutes() {
  const [toast, setToast] = useState('');
  const navigate = useNavigate();

  function finishSavingProduct(message) {
    setToast(message);
    navigate('/products');
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/products" replace />} />
      <Route path="/products" element={<ProductList toast={toast} setToast={setToast} />} />
      <Route
        path="/products/new"
        element={<ProductForm onSuccess={function () { finishSavingProduct('Đã thêm sản phẩm'); }} />}
      />
      <Route
        path="/products/:id/edit"
        element={<ProductForm onSuccess={function () { finishSavingProduct('Đã cập nhật sản phẩm'); }} />}
      />
      <Route path="*" element={<Navigate to="/products" replace />} />
    </Routes>
  );
}

export default function App() {
  return <AppRoutes />;
}
