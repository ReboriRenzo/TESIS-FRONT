import { supabase } from "@/lib/supabaseClient";

export interface Todo {
  id: string;
  content: string;
  created_at: string;
  updated_at: string;
  user_id: string;
}

export const getTodos = async (): Promise<Todo[]> => {
  try {
    console.log('Intentando obtener TODOs...');
    
    // Verificar que el usuario esté autenticado
    const { data: { user } } = await supabase.auth.getUser();
    console.log('Usuario autenticado:', user?.email);
    
    if (!user) {
      throw new Error('Usuario no autenticado');
    }

    const { data, error } = await supabase
      .from('todo')
      .select('*')
      .order('created_at', { ascending: false });

    console.log('Respuesta de Supabase:', { data, error });

    if (error) {
      console.error('Error fetching todos:', error);
      throw error;
    }

    console.log('TODOs obtenidos exitosamente:', data);
    return data || [];
  } catch (error) {
    console.error('Error in getTodos:', error);
    throw error;
  }
};

export const createTodo = async (content: string): Promise<Todo> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      throw new Error('Usuario no autenticado');
    }

    const { data, error } = await supabase
      .from('todo')
      .insert([
        {
          content,
          user_id: user.id
        }
      ])
      .select()
      .single();

    if (error) {
      console.error('Error creating todo:', error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error('Error in createTodo:', error);
    throw error;
  }
};

export const deleteTodo = async (id: string): Promise<void> => {
  try {
    const { error } = await supabase
      .from('todo')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting todo:', error);
      throw error;
    }
  } catch (error) {
    console.error('Error in deleteTodo:', error);
    throw error;
  }
};
