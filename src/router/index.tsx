import { createBrowserRouter } from 'react-router-dom';
import App from '@/App';
import { PublicLayout } from '@/components/layout/PublicLayout';

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      {
        path: '/',
        element: <App />,
      },
    ],
  },
]);
