"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getTodos, createTodo, deleteTodo, Todo } from "@/lib/api/todos";
import { log } from "@/lib/utils";

export default function TodoPage() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodo, setNewTodo] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  // Cargar todos al montar el componente
  useEffect(() => {
    loadTodos();
  }, []);

  const loadTodos = async () => {
    try {
      setIsLoading(true);
      const todosData = await getTodos();
      setTodos(todosData);
      log("TODOs cargados: " + JSON.stringify(todosData));
    } catch (error) {
      log("Error cargando TODOs: " + error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newTodo.trim()) {
      return;
    }

    try {
      setIsCreating(true);
      const createdTodo = await createTodo(newTodo.trim());
      setTodos(prev => [createdTodo, ...prev]);
      setNewTodo("");
      log("TODO creado: " + JSON.stringify(createdTodo));
    } catch (error) {
      log("Error creando TODO: " + error);
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteTodo = async (id: string) => {
    try {
      await deleteTodo(id);
      setTodos(prev => prev.filter(todo => todo.id !== id));
      log("TODO eliminado: " + id);
    } catch (error) {
      log("Error eliminando TODO: " + error);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle>Lista de Tareas</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Formulario para agregar nueva tarea */}
          <form onSubmit={handleCreateTodo} className="flex gap-2">
            <Input
              type="text"
              placeholder="Escribe una nueva tarea..."
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
              className="flex-1"
              disabled={isCreating}
            />
            <Button 
              type="submit" 
              disabled={isCreating || !newTodo.trim()}
            >
              {isCreating ? "Agregando..." : "Agregar"}
            </Button>
          </form>

          {/* Lista de tareas */}
          <div className="space-y-3">
            {isLoading ? (
              <div className="text-center py-4">
                <p>Cargando tareas...</p>
              </div>
            ) : todos.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>No hay tareas. ¡Agrega tu primera tarea!</p>
              </div>
            ) : (
              todos.map((todo) => (
                <Card key={todo.id} className="border-l-4 border-l-blue-500">
                  <CardContent className="pt-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <p className="text-sm font-medium">{todo.content}</p>
                        <div className="text-xs text-gray-500 mt-1">
                          <p>Creado: {formatDate(todo.created_at)}</p>
                          {todo.updated_at !== todo.created_at && (
                            <p>Actualizado: {formatDate(todo.updated_at)}</p>
                          )}
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteTodo(todo.id)}
                        className="ml-4 text-red-600 hover:text-red-700"
                      >
                        Eliminar
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Botón para recargar */}
          <div className="text-center">
            <Button 
              variant="outline" 
              onClick={loadTodos}
              disabled={isLoading}
            >
              {isLoading ? "Cargando..." : "Recargar Lista"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}