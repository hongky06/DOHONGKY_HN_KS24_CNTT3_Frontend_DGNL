import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import api from '../api/axiosClient.js';
import ProductForm from './ProductForm.jsx';
import ProductTable from './ProductTable.jsx';

vi.mock('../api/axiosClient.js', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('product views', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows release labels and highlights zero stock', () => {
    render(
      <MemoryRouter>
        <ProductTable
          products={[
            { id: 1, name: 'Sách A', sku: 'AB-12345', category: 'novel', price: 10000, stock: 0, status: 'active' },
            { id: 2, name: 'Sách B', sku: 'CD-12345', category: 'comic', price: 20000, stock: 2, status: 'inactive' },
          ]}
          onDelete={vi.fn()}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText('Đang phát hành')).toBeInTheDocument();
    expect(screen.getByText('Ngừng phát hành')).toBeInTheDocument();
    expect(screen.getByText('Hết sách')).toBeInTheDocument();
  });

  it('shows field validation errors without sending an invalid form', async () => {
    api.get.mockResolvedValue({ data: [{ id: 'novel', name: 'Văn học' }] });
    render(
      <MemoryRouter initialEntries={['/products/new']}>
        <Routes>
          <Route path="/products/new" element={<ProductForm onSuccess={vi.fn()} />} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.click(await screen.findByTestId('submit-button'));

    expect(await screen.findByTestId('field-error-name')).toBeInTheDocument();
    expect(screen.getByTestId('field-error-sku')).toBeInTheDocument();
    expect(screen.getByTestId('field-error-category')).toBeInTheDocument();
    expect(screen.getByTestId('field-error-price')).toBeInTheDocument();
    expect(screen.getByTestId('field-error-stock')).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('keeps entered values and shows the server SKU conflict message', async () => {
    api.get.mockResolvedValue({ data: [{ id: 'novel', name: 'Văn học' }] });
    api.post.mockRejectedValue({
      response: { status: 409, data: { message: 'SKU đã tồn tại' } },
    });
    render(
      <MemoryRouter initialEntries={['/products/new']}>
        <Routes>
          <Route path="/products/new" element={<ProductForm onSuccess={vi.fn()} />} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.change(await screen.findByLabelText('Tên sản phẩm'), { target: { value: 'Sách mới' } });
    fireEvent.change(screen.getByLabelText('SKU'), { target: { value: 'AB-12345' } });
    fireEvent.change(screen.getByLabelText('Danh mục'), { target: { value: 'novel' } });
    fireEvent.change(screen.getByLabelText('Giá (₫)'), { target: { value: '12000' } });
    fireEvent.change(screen.getByLabelText('Tồn kho'), { target: { value: '4' } });
    fireEvent.click(screen.getByTestId('submit-button'));

    expect(await screen.findByTestId('field-error-sku')).toHaveTextContent('SKU đã tồn tại');
    expect(screen.getByLabelText('Tên sản phẩm')).toHaveValue('Sách mới');
    await waitFor(() => expect(api.post).toHaveBeenCalledTimes(1));
  });
});
