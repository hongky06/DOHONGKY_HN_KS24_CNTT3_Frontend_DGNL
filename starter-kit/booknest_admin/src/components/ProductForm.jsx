import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axiosClient.js';

const blankProduct = {
  name: '',
  sku: '',
  category: '',
  price: '',
  stock: '',
  status: 'active',
};

function checkForm(formData) {
  const errors = {};
  const trimmedName = formData.name.trim();

  if (trimmedName.length < 3 || trimmedName.length > 100) {
    errors.name = 'Tên sản phẩm phải có từ 3 đến 100 ký tự.';
  }

  if (!/^[A-Z]{2}-\d{5}$/.test(formData.sku)) {
    errors.sku = 'SKU phải có dạng AB-12345 (2 chữ in hoa và 5 chữ số).';
  }

  if (formData.category === '') {
    errors.category = 'Vui lòng chọn danh mục.';
  }

  if (formData.price === '' || Number(formData.price) <= 0 || !Number.isFinite(Number(formData.price))) {
    errors.price = 'Giá phải là số lớn hơn 0.';
  }

  if (formData.stock === '' || Number(formData.stock) < 0 || !Number.isInteger(Number(formData.stock))) {
    errors.stock = 'Tồn kho phải là số nguyên không âm.';
  }

  return errors;
}

function getErrorMessage(error) {
  if (error.response && error.response.data && error.response.data.message) {
    return error.response.data.message;
  }
  if (error.message) {
    return error.message;
  }
  return 'Không thể thực hiện yêu cầu.';
}

export default function ProductForm({ onSuccess }) {
  const { id } = useParams();
  const isEditing = id !== undefined;

  const [formData, setFormData] = useState({ ...blankProduct });
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [pageError, setPageError] = useState('');

  // Khóa request ngay khi bấm lưu để tránh gửi nhiều lần liên tiếp.
  const requestIsRunning = useRef(false);

  useEffect(() => {
    let isComponentOpen = true;

    async function loadFormData() {
      setIsLoading(true);
      setPageError('');

      try {
        const categoryResponse = await api.get('/categories');
        if (!isComponentOpen) return;
        setCategories(categoryResponse.data);

        if (isEditing) {
          const productResponse = await api.get('/products/' + id);
          if (!isComponentOpen) return;

          const product = productResponse.data;
          setFormData({
            name: product.name,
            sku: product.sku,
            category: product.category,
            price: String(product.price),
            stock: String(product.stock),
            status: product.status,
          });
        }
      } catch (error) {
        if (!isComponentOpen) return;

        if (error.response && error.response.status === 404) {
          setPageError('Không tìm thấy sản phẩm');
        } else {
          setPageError(getErrorMessage(error));
        }
      } finally {
        if (isComponentOpen) {
          setIsLoading(false);
        }
      }
    }

    loadFormData();

    return function () {
      isComponentOpen = false;
    };
  }, [id, isEditing]);

  function updateField(event) {
    const fieldName = event.target.name;
    const fieldValue = event.target.value;

    setFormData({
      ...formData,
      [fieldName]: fieldValue,
    });

    setErrors({
      ...errors,
      [fieldName]: '',
    });
  }

  async function submitForm(event) {
    event.preventDefault();

    if (requestIsRunning.current) return;

    const formErrors = checkForm(formData);
    setErrors(formErrors);

    if (Object.keys(formErrors).length > 0) {
      return;
    }

    requestIsRunning.current = true;
    setIsSaving(true);
    setPageError('');

    const productToSave = {
      name: formData.name.trim(),
      sku: formData.sku,
      category: formData.category,
      price: Number(formData.price),
      stock: Number(formData.stock),
      status: formData.status,
    };

    try {
      if (isEditing) {
        await api.put('/products/' + id, productToSave);
      } else {
        await api.post('/products', productToSave);
      }

      onSuccess();
    } catch (error) {
      if (error.response && error.response.status === 409) {
        const serverMessage = getErrorMessage(error);
        setErrors({
          ...errors,
          sku: serverMessage,
        });
      } else if (error.response && error.response.status === 404 && isEditing) {
        setPageError('Không tìm thấy sản phẩm');
      } else {
        setPageError(getErrorMessage(error));
      }
    } finally {
      requestIsRunning.current = false;
      setIsSaving(false);
    }
  }

  return (
    <>
      <header className="topbar">
        <Link className="brand" to="/products">BookNest Admin</Link>
      </header>

      <main className="page form-page">
        {isLoading ? (
          <div className="state-message" data-testid="loading">Đang tải biểu mẫu...</div>
        ) : (
          <>
            <Link className="back-link" to="/products">← Quay lại danh sách</Link>

            <div className="page-heading form-heading">
              <div>
                <p className="eyebrow">QUẢN LÝ KHO SÁCH</p>
                <h1>{isEditing ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
              </div>
            </div>

            {pageError !== '' ? (
              <p className="error-panel" role="alert">{pageError}</p>
            ) : (
              <form className="product-form" data-testid="product-form" onSubmit={submitForm} noValidate>
                <div className="form-grid">
                  <label className="form-field" htmlFor="name">
                    Tên sản phẩm
                    <input id="name" name="name" value={formData.name} onChange={updateField} />
                    {errors.name && (
                      <span className="field-error field-error-name" data-testid="field-error-name">
                        {errors.name}
                      </span>
                    )}
                  </label>

                  <label className="form-field" htmlFor="sku">
                    SKU
                    <input id="sku" name="sku" value={formData.sku} onChange={updateField} placeholder="AB-12345" />
                    {errors.sku && (
                      <span className="field-error field-error-sku" data-testid="field-error-sku">
                        {errors.sku}
                      </span>
                    )}
                  </label>

                  <label className="form-field" htmlFor="category">
                    Danh mục
                    <select id="category" name="category" value={formData.category} onChange={updateField}>
                      <option value="">Chọn danh mục</option>
                      {categories.map(function (category) {
                        return (
                          <option key={category.id} value={category.id}>
                            {category.name}
                          </option>
                        );
                      })}
                    </select>
                    {errors.category && (
                      <span className="field-error field-error-category" data-testid="field-error-category">
                        {errors.category}
                      </span>
                    )}
                  </label>

                  <label className="form-field" htmlFor="price">
                    Giá (₫)
                    <input
                      id="price"
                      name="price"
                      type="number"
                      min="0"
                      step="any"
                      value={formData.price}
                      onChange={updateField}
                    />
                    {errors.price && (
                      <span className="field-error field-error-price" data-testid="field-error-price">
                        {errors.price}
                      </span>
                    )}
                  </label>

                  <label className="form-field" htmlFor="stock">
                    Tồn kho
                    <input
                      id="stock"
                      name="stock"
                      type="number"
                      min="0"
                      step="1"
                      value={formData.stock}
                      onChange={updateField}
                    />
                    {errors.stock && (
                      <span className="field-error field-error-stock" data-testid="field-error-stock">
                        {errors.stock}
                      </span>
                    )}
                  </label>

                  <label className="form-field" htmlFor="status">
                    Trạng thái
                    <select id="status" name="status" value={formData.status} onChange={updateField}>
                      <option value="active">Đang phát hành</option>
                      <option value="inactive">Ngừng phát hành</option>
                    </select>
                  </label>
                </div>

                <div className="form-actions">
                  <Link className="button button-secondary" to="/products">Huỷ</Link>
                  <button
                    className="button button-primary"
                    data-testid="submit-button"
                    type="submit"
                    disabled={isSaving}
                  >
                    {isSaving ? 'Đang lưu...' : 'Lưu sản phẩm'}
                  </button>
                </div>
              </form>
            )}
          </>
        )}
      </main>
    </>
  );
}
