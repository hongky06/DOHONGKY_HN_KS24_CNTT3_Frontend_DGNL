import { useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes, useNavigate, useSearchParams } from 'react-router-dom';
import api from './api/axiosClient.js';
import ProductForm from './components/ProductForm.jsx';
import ProductTable from './components/ProductTable.jsx';
import useProductSearch from './hooks/useProductSearch.js';

function ProductList({ toast, setToast }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [productToDelete, setProductToDelete] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [reloadNumber, setReloadNumber] = useState(0);

  const rawPage = Number(searchParams.get('page') || 1);
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;
  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const status = searchParams.get('status') || '';

  const searchResult = useProductSearch({
    q: q.trim(),
    category,
    status,
    page,
    limit: 8,
    reload: reloadNumber,
  });
  const products = searchResult.data;
  const isLoading = searchResult.loading;
  const errorMessage = searchResult.error || '';
  const totalPages = Math.max(1, Math.ceil(searchResult.total / 8));

  useEffect(() => {
    let active = true;
    api.get('/categories')
      .then(function (response) {
        if (active) setCategories(response.data);
      })
      .catch(function () {});
    return function () { active = false; };
  }, []);

  useEffect(() => {
    if (searchResult.total === 0) return;
    if (page > totalPages) {
      setSearchParams(function (params) {
        params.set('page', String(totalPages));
        return params;
      });
    }
  }, [page, searchResult.total, totalPages, setSearchParams]);

  useEffect(() => {
    if (rawPage < 1 || !Number.isInteger(rawPage)) {
      setSearchParams(function (params) {
        params.set('page', '1');
        return params;
      });
    }
  }, [rawPage, setSearchParams]);

  function updateUrl(name, value, resetPage) {
    setSearchParams(function (params) {
      if (value) params.set(name, value);
      else params.delete(name);
      if (resetPage) params.set('page', '1');
      else if (!params.get('page')) params.set('page', '1');
      return params;
    });
  }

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
      setProductToDelete(null);
      setToast('Đã xoá sản phẩm');
      setReloadNumber(function (value) { return value + 1; });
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
            <h1>Sản phẩm</h1>
          </div>

          <Link className="button button-primary" data-testid="add-button" to="/products/new">
            <span aria-hidden="true">+</span> Thêm sản phẩm
          </Link>
        </div>

        {toast !== '' && <div className="toast" role="status">{toast}</div>}

        <div className="search-filter-bar">
          <input
            className="search-input"
            data-testid="search-input"
            type="search"
            placeholder="Tìm theo tên hoặc SKU"
            value={q}
            onChange={function (event) {
              updateUrl('q', event.target.value.trim(), true);
            }}
          />
          <select
            className="category-filter"
            data-testid="category-filter"
            value={category}
            onChange={function (event) {
              updateUrl('category', event.target.value, true);
            }}
          >
            <option value="">Tất cả</option>
            {categories.map(function (item) {
              return <option key={item.id} value={item.id}>{item.name}</option>;
            })}
          </select>
          <select
            className="status-filter"
            data-testid="status-filter"
            value={status}
            onChange={function (event) {
              updateUrl('status', event.target.value, true);
            }}
          >
            <option value="">Tất cả</option>
            <option value="active">Đang phát hành</option>
            <option value="inactive">Ngừng phát hành</option>
          </select>
        </div>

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
                setReloadNumber(function (value) { return value + 1; });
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

        {!isLoading && errorMessage === '' && searchResult.total > 0 && (
          <div className="pagination" data-testid="pagination">
            <button
              className="button button-secondary"
              data-testid="page-prev"
              type="button"
              disabled={page <= 1}
              onClick={function () {
                updateUrl('page', String(page - 1), false);
              }}
            >
              Trước
            </button>
            <span className="page-current" data-testid="page-current">{page} / {totalPages}</span>
            <button
              className="button button-secondary"
              data-testid="page-next"
              type="button"
              disabled={page >= totalPages}
              onClick={function () {
                updateUrl('page', String(page + 1), false);
              }}
            >
              Sau
            </button>
          </div>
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
