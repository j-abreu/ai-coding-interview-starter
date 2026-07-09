import { ConnectionStatus } from "./components/ConnectionStatus";
import { Header } from "./components/Header";

function App() {
  return (
    <div className="mx-auto min-h-screen max-w-2xl px-6 py-12">
      <Header />
      <ConnectionStatus />
      <p className="mt-8 text-sm text-neutral-500 dark:text-neutral-400">
        No domain data yet — once you've agreed on features and added models,
        build your UI here.
      </p>
    </div>
  );
}

export default App;
