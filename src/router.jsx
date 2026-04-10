import { createBrowserRouter } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import Dashboard from './pages/dashboard/Dashboard'
import Products from './pages/products/Products'
import Categories from './pages/categories/Categories'
import Enquiries from './pages/enquiries/Enquiries'
import Category from './pages/category/Category'
import Login from './pages/login/Login'
import ProductRoute from './components/ProductRoute'
import Subcategories from './pages/subcategory/Subcategories'

export const router = createBrowserRouter([
  { path: '/login', element: <Login /> },
  {
    path: '/',
    element: (
      <ProductRoute>
        <MainLayout />
      </ProductRoute>
    ),
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'products', element: <Products /> },
      { path: 'categories', element: <Categories /> },
      { path: 'enquiries', element: <Enquiries /> },
      { path: 'category', element: <Category /> },
      { path: 'subcategories', element: <Subcategories /> }
      // ✅ Fixed: was 'users'
    ]
  }
])