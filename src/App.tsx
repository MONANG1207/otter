import { RouterProvider } from 'react-router';
import { SnackHost } from './features/shared/components';
import { router } from './routes';

export default function App() {
  return (
    <>
      <RouterProvider router={router} />
      <SnackHost />
    </>
  );
}
