'use client';

import { useState, useEffect, useRef } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FormConfig, Field } from '@/lib/forms/types';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { MultiSelect } from '@/components/ui/multi-select';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface DynamicFormProps {
  config: FormConfig | (() => Promise<FormConfig>);
  onSubmit?: (data: any) => void;
  isLoading?: boolean;
  defaultValues?: Record<string, any>;
  columns?: number;
}

export default function DynamicForm({
  config,
  onSubmit = () => {},
  isLoading = false,
  defaultValues = {},
  columns = 2,
}: DynamicFormProps) {
  const [formConfig, setFormConfig] = useState<FormConfig | null>(null);
  const [isConfigLoading, setIsConfigLoading] = useState(true);
  const [dynamicOptions, setDynamicOptions] = useState<Record<string, FieldOption[]>>({});
  const initialLoadDone = useRef(false);

  useEffect(() => {
    const loadConfig = async () => {
      try {
        setIsConfigLoading(true);
        initialLoadDone.current = false; // Reiniciar el flag cuando se carga nueva configuración
        const resolvedConfig = typeof config === 'function' ? await config() : config;
        setFormConfig(resolvedConfig);
        
        // Inicializar opciones dinámicas para campos dependientes
        const initialOptions: Record<string, FieldOption[]> = {};
        resolvedConfig.fields.forEach(field => {
          if (field.dependsOn && field.loadOptions) {
            initialOptions[field.name] = [];
          }
        });
        setDynamicOptions(initialOptions);
      } catch (error) {
        console.error('Error al cargar la configuración del formulario:', error);
      } finally {
        setIsConfigLoading(false);
      }
    };

    loadConfig();
  }, [config]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    control,
    formState: { errors },
  } = useForm<any>({
    resolver: formConfig ? zodResolver(formConfig.schema as any) : undefined,
    defaultValues,
  });

  // Establecer valores por defecto cuando el formulario se carga (solo una vez)
  useEffect(() => {
    if (!formConfig || initialLoadDone.current) return;
    
    // Establecer valores por defecto de los campos
    formConfig.fields.forEach(field => {
      if (field.defaultValue !== undefined) {
        setValue(field.name, field.defaultValue, { shouldValidate: false });
      }
    });
    
    // Cargar opciones para campos dependientes si hay valores por defecto (solo una vez)
    const loadInitialOptions = async () => {
      for (const field of formConfig.fields) {
        if (field.dependsOn && field.loadOptions && defaultValues[field.dependsOn]) {
          const parentValue = defaultValues[field.dependsOn];
          try {
            const options = await field.loadOptions(parentValue);
            setDynamicOptions(prev => ({
              ...prev,
              [field.name]: options
            }));
          } catch (error) {
            console.error(`Error cargando opciones iniciales para ${field.name}:`, error);
          }
        }
      }
      initialLoadDone.current = true;
    };
    
    loadInitialOptions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formConfig]); // Solo ejecutar cuando cambia formConfig

  // Obtener el primer campo dependiente (en nuestro caso, Modelo que depende de Marca)
  const dependentField = formConfig?.fields.find(f => f.dependsOn && f.loadOptions);
  const parentFieldName = dependentField?.dependsOn;
  
  // Observar el campo padre usando useWatch
  const parentValue = useWatch({
    control,
    name: parentFieldName || '',
    defaultValue: '',
  });

  // Efecto para cargar opciones cuando cambia el valor del campo padre (después de la carga inicial)
  useEffect(() => {
    if (!formConfig || !dependentField || !parentFieldName || !initialLoadDone.current) return;

    if (parentValue) {
      // Limpiar el valor del campo dependiente cuando cambia el padre
      const currentValue = watch(dependentField.name);
      // Solo limpiar si el valor actual no es válido para la nueva marca
      setValue(dependentField.name, '', { shouldValidate: false });
      
      // Cargar nuevas opciones
      dependentField.loadOptions!(parentValue).then(options => {
        setDynamicOptions(prev => ({
          ...prev,
          [dependentField.name]: options
        }));
      }).catch(error => {
        console.error(`Error cargando opciones para ${dependentField.name}:`, error);
      });
    } else {
      // Si se limpia el campo padre, limpiar el dependiente
      setValue(dependentField.name, '', { shouldValidate: false });
      setDynamicOptions(prev => ({
        ...prev,
        [dependentField.name]: []
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parentValue, initialLoadDone.current]); // Solo ejecutar cuando cambia parentValue y después de la carga inicial

  const handleFormSubmit = async (data: any) => {
    console.log("=== DynamicForm: handleFormSubmit llamado ===");
    console.log("Datos del formulario:", JSON.stringify(data, null, 2));
    console.log("onSubmit existe:", !!onSubmit);
    
    try {
      if (!onSubmit) {
        console.error("onSubmit no está definido!");
        return;
      }
      
      await onSubmit(data);
      console.log("=== DynamicForm: onSubmit completado exitosamente ===");
    } catch (error: any) {
      console.error("=== DynamicForm: Error en handleFormSubmit ===");
      console.error("Error:", error);
      console.error("Error message:", error?.message);
      // No re-lanzar el error, ya que el componente padre (handleSubmit) lo maneja
      // El error ya fue manejado en el componente padre con toast
    }
  };

  const renderField = (field: Field) => {
    const { name, type, label, required, options, description } = field;
    const error = errors[name]?.message as string;

    switch (type) {
      case 'text':
      case 'email':
      case 'password':
      case 'number':
      case 'date':
      case 'time':
        // Handler para prevenir entrada de números cuando allowNumbers es false
        // y para prevenir caracteres especiales cuando allowSpecialChars es false
        const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
          if (type === 'text') {
            // Bloquear números si allowNumbers es false
            if (field.allowNumbers === false) {
              const isControlKey = e.ctrlKey || e.metaKey || e.altKey || 
                                   ['Backspace', 'Delete', 'Tab', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key);
              if (!isControlKey && e.key.length === 1 && /[0-9]/.test(e.key)) {
                e.preventDefault();
              }
            }
            
            // Bloquear caracteres especiales si allowSpecialChars es false
            if (field.allowSpecialChars === false) {
              const isControlKey = e.ctrlKey || e.metaKey || e.altKey || 
                                   ['Backspace', 'Delete', 'Tab', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'Space'].includes(e.key);
              // Permitir letras, números, espacios y caracteres acentuados
              if (!isControlKey && e.key.length === 1 && !/^[A-Za-zÁÉÍÓÚáéíóúÑñ0-9\s]$/.test(e.key)) {
                e.preventDefault();
              }
            }
          }
        };
        
        return (
          <div className="space-y-2">
            <Label htmlFor={name}>{label}{required && ' *'}</Label>
            <Input
              id={name}
              type={type}
              {...register(name)}
              className={cn(error && 'border-red-500')}
              readOnly={field.readOnly}
              onKeyDown={handleKeyDown}
              step={field.step} // Para permitir decimales en campos numéricos
            />
            {error && <p className="text-sm text-red-500">{error}</p>}
            {description && <p className="text-sm text-gray-500">{description}</p>}
          </div>
        );

      case 'textarea':
        return (
          <div className="space-y-2">
            <Label htmlFor={name}>{label}{required && ' *'}</Label>
            <Textarea
              id={name}
              {...register(name)}
              className={cn(error && 'border-red-500')}
            />
            {error && <p className="text-sm text-red-500">{error}</p>}
            {description && <p className="text-sm text-gray-500">{description}</p>}
          </div>
        );

      case 'select':
        // Usar opciones dinámicas si el campo depende de otro, sino usar las opciones estáticas
        const fieldOptions = field.dependsOn ? (dynamicOptions[name] || []) : (options || []);
        const isDisabled = field.dependsOn && !watch(field.dependsOn);
        const currentValue = watch(name);
        const fieldValue = currentValue || field.defaultValue || '';
        
        // Sincronización especial para colores predeterminados
        const handleColorSelectChange = (value: string) => {
          setValue(name, value);
          
          // Si es el campo ColorPredeterminado, actualizar el nombre automáticamente
          if (name === 'ColorPredeterminado' && value) {
            setValue('Nombre', value);
            
            // También actualizar el color personalizado si existe el color en la lista
            try {
              const { coloresPredeterminados } = require('@/lib/forms/color.form');
              const colorSeleccionado = coloresPredeterminados.find((c: any) => c.value === value);
              if (colorSeleccionado) {
                setValue('ColorPersonalizado', colorSeleccionado.hex);
              }
            } catch (e) {
              // Ignorar si no se puede importar
            }
          }
        };
        
        return (
          <div className="space-y-2">
            <Label htmlFor={name}>{label}{required && ' *'}</Label>
            <Select
              onValueChange={name === 'ColorPredeterminado' ? handleColorSelectChange : (value) => setValue(name, value)}
              value={fieldValue}
              defaultValue={field.defaultValue}
              disabled={isDisabled || field.disabled}
            >
              <SelectTrigger className={cn(error && 'border-red-500', 'w-full')}>
                <SelectValue placeholder={isDisabled ? "Seleccione primero la marca" : "Selecciona una opción"} />
              </SelectTrigger>
              <SelectContent>
                {fieldOptions.length > 0 ? (
                  fieldOptions
                    .filter(option => option.value !== "" && option.value !== undefined) // Filtrar valores vacíos
                    .map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))
                ) : (
                  <SelectItem value="no-options" disabled>
                    {isDisabled ? "Seleccione primero la marca" : "No hay opciones disponibles"}
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
            {error && <p className="text-sm text-red-500">{error}</p>}
            {description && <p className="text-sm text-gray-500">{description}</p>}
          </div>
        );

      case 'color':
        const colorValue = watch(name) || '#000000';
        const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
          const newColor = e.target.value;
          setValue(name, newColor);
          
          // Si es el campo ColorPersonalizado y no hay un color predeterminado seleccionado,
          // no actualizar el nombre automáticamente (dejar que el usuario lo ingrese)
        };
        
        return (
          <div className="space-y-2">
            <Label htmlFor={name}>{label}{required && ' *'}</Label>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Input
                  id={name}
                  type="color"
                  {...register(name)}
                  onChange={handleColorChange}
                  className={cn(error && 'border-red-500', 'h-12 w-20 cursor-pointer')}
                  style={{ padding: '2px' }}
                />
              </div>
              <Input
                type="text"
                value={colorValue.toUpperCase()}
                readOnly
                className="flex-1 font-mono text-sm"
                placeholder="#000000"
              />
            </div>
            {error && <p className="text-sm text-red-500">{error}</p>}
            {description && <p className="text-sm text-gray-500">{description}</p>}
          </div>
        );

      case 'checkbox':
        return (
          <div className="flex items-center space-x-2">
            <Checkbox
              id={name}
              checked={watch(name)}
              onCheckedChange={(checked) => setValue(name, checked)}
            />
            <Label htmlFor={name}>{label}</Label>
            {error && <p className="text-sm text-red-500">{error}</p>}
            {description && <p className="text-sm text-gray-500">{description}</p>}
          </div>
        );

      case 'multiselect':
        return (
          <div className="space-y-2">
            <Label htmlFor={name}>{label}{required && ' *'}</Label>
            <MultiSelect
              options={options || []}
              selected={(watch(name) || []).map((value: string) => {
                const option = options?.find(opt => opt.value === value);
                return option || { label: value, value };
              })}
              onChange={(selected) => {
                setValue(name, selected.map(s => s.value));
              }}
              placeholder="Selecciona los permisos"
            />
            {error && <p className="text-sm text-red-500">{error}</p>}
            {description && <p className="text-sm text-gray-500">{description}</p>}
          </div>
        );

      case 'radio':
        return (
          <div key={name} className="space-y-2">
            <Label>{label}</Label>
            <RadioGroup
              onValueChange={(value) => setValue(name, value === "true")}
              defaultValue={watch(name)?.toString() || "false"}
              className="flex flex-col space-y-1"
            >
              {options?.map((option) => (
                <div key={option.value} className="flex items-center space-x-2">
                  <RadioGroupItem value={option.value} id={`${name}-${option.value}`} />
                  <Label htmlFor={`${name}-${option.value}`} className="font-normal">
                    {option.label}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>
        );

      default:
        return null;
    }
  };

  if (isConfigLoading || !formConfig) {
    return (
      <Card className="w-full">
        <CardContent className="flex items-center justify-center py-8">
          <p>Cargando formulario...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      {
        formConfig.title && (
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">{formConfig.title}</CardTitle>
            {formConfig.description && (
              <CardDescription>{formConfig.description}</CardDescription>
            )}
          </CardHeader>
        )
      }
      
      <CardContent className="my-4">
        <form onSubmit={handleSubmit(handleFormSubmit, (errors) => {
          console.error("=== DynamicForm: Errores de validación ===");
          console.error("Errores:", errors);
          console.error("Número de errores:", Object.keys(errors).length);
          // Mostrar errores en la consola para debugging
          Object.keys(errors).forEach((key) => {
            console.error(`Campo ${key}:`, errors[key]);
          });
        })} className="space-y-4">
          <div className={cn(
            "grid grid-cols-1 gap-4",
            columns === 2 && "md:grid-cols-2",
            columns === 3 && "md:grid-cols-3",
            columns === 4 && "md:grid-cols-4",
            columns === 5 && "md:grid-cols-5",
            columns === 6 && "md:grid-cols-6"
          )}>
            {formConfig.fields.map((field) => (
              <div key={field.name} className={field.type === 'textarea' ? 'md:col-span-full' : ''}>
                {renderField(field)}
              </div>
            ))}
          </div>
          <Button
            type="submit"
            className="w-full mt-4"
            disabled={isLoading}
            onClick={() => {
              console.log("=== DynamicForm: Botón de submit clickeado ===");
              console.log("isLoading:", isLoading);
              console.log("Errores del formulario:", errors);
            }}
          >
            {isLoading ? 'Procesando...' : formConfig.submitText}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
} 