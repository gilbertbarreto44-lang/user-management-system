import { useState } from "react";
import UserForm from "./UserForm";
import UsersList from "./UsersList";
import { trpc } from "@/lib/trpc";

export default function Home() {
  const [refreshKey, setRefreshKey] = useState(0);
  const utils = trpc.useUtils();

  const handleUserCreated = () => {
    // Invalidar cache para atualizar a lista
    utils.users.list.invalidate();
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-4">
            Sistema de Gestão de Usuários
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Cadastre e gerencie usuários de forma elegante e eficiente
          </p>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Formulário */}
          <div className="lg:col-span-1">
            <div className="sticky top-8">
              <UserForm onSuccess={handleUserCreated} />
            </div>
          </div>

          {/* Lista de Usuários */}
          <div className="lg:col-span-2">
            <UsersList key={refreshKey} />
          </div>
        </div>
      </div>
    </div>
  );
}
