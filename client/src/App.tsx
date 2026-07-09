import { ErrorBanner } from "./components/ErrorBanner";
import { Header } from "./components/Header";
import { ItemForm } from "./components/ItemForm";
import { ItemList } from "./components/ItemList";
import { useItems } from "./hooks/useItems";
import { useUsers } from "./hooks/useUsers";

function App() {
  const { users, error: usersError } = useUsers();
  const { items, loading, error: itemsError, createItem, updateStatus, deleteItem } = useItems();

  const error = itemsError ?? usersError;

  return (
    <div className="mx-auto min-h-screen max-w-2xl px-6 py-12">
      <Header />
      {error && <ErrorBanner message={error} />}
      <ItemForm users={users} onCreate={createItem} />
      <ItemList items={items} loading={loading} onStatusChange={updateStatus} onDelete={deleteItem} />
    </div>
  );
}

export default App;
