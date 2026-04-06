import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { Loader2, Mail, User } from "lucide-react";

interface UserFormProps {
  onSuccess?: () => void;
}

export default function UserForm({ onSuccess }: UserFormProps) {
  const [formData, setFormData] = useState({ name: "", email: "" });
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  const createUserMutation = trpc.users.create.useMutation({
    onSuccess: () => {
      toast.success("Usuário cadastrado com sucesso!");
      setFormData({ name: "", email: "" });
      setErrors({});
      onSuccess?.();
    },
    onError: (error) => {
      if (error.data?.code === "CONFLICT") {
        toast.error("Este email já está cadastrado");
        setErrors({ email: "Email já existe" });
      } else {
        toast.error(error.message || "Erro ao cadastrar usuário");
      }
    },
  });

  const validateForm = () => {
    const newErrors: { name?: string; email?: string } = {};

    if (!formData.name.trim()) {
      newErrors.name = "Nome é obrigatório";
    } else if (formData.name.length > 255) {
      newErrors.name = "Nome não pode ter mais de 255 caracteres";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      newErrors.email = "Email é obrigatório";
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = "Email inválido";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    createUserMutation.mutate({
      name: formData.name.trim(),
      email: formData.email.trim(),
    });
  };

  return (
    <Card className="w-full max-w-md mx-auto border-0 shadow-lg bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-800">
      <CardHeader className="space-y-2">
        <CardTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Cadastrar Usuário
        </CardTitle>
        <CardDescription className="text-slate-600 dark:text-slate-400">
          Preencha os dados abaixo para criar uma nova conta
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <User className="w-4 h-4 text-blue-600" />
              Nome Completo
            </Label>
            <Input
              id="name"
              type="text"
              placeholder="Ex: João Silva"
              value={formData.name}
              onChange={(e) => {
                setFormData({ ...formData, name: e.target.value });
                if (errors.name) setErrors({ ...errors, name: undefined });
              }}
              className={`border-slate-200 dark:border-slate-700 transition-all ${
                errors.name ? "border-red-500 focus:ring-red-500" : "focus:ring-blue-500"
              }`}
              disabled={createUserMutation.isPending}
            />
            {errors.name && (
              <p className="text-sm text-red-500 font-medium">{errors.name}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <Mail className="w-4 h-4 text-purple-600" />
              Email
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="Ex: joao@example.com"
              value={formData.email}
              onChange={(e) => {
                setFormData({ ...formData, email: e.target.value });
                if (errors.email) setErrors({ ...errors, email: undefined });
              }}
              className={`border-slate-200 dark:border-slate-700 transition-all ${
                errors.email ? "border-red-500 focus:ring-red-500" : "focus:ring-purple-500"
              }`}
              disabled={createUserMutation.isPending}
            />
            {errors.email && (
              <p className="text-sm text-red-500 font-medium">{errors.email}</p>
            )}
          </div>

          <Button
            type="submit"
            disabled={createUserMutation.isPending}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-2 h-10 rounded-lg transition-all shadow-md hover:shadow-lg"
          >
            {createUserMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Cadastrando...
              </>
            ) : (
              "Cadastrar"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
