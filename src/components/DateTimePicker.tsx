"use client"

import { useState, useEffect } from "react"
import { ChevronDownIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"

export function DatePicker({ label, value, onChange }: { label: string, value: Date | undefined, onChange: (date: Date | undefined) => void }) {
  const [open, setOpen] = useState(false)
  const [date, setDate] = useState<Date | undefined>(value || undefined)

  // Sincronizar el estado interno cuando cambie el valor externo
  useEffect(() => {
    setDate(value || undefined)
  }, [value])

  return (
    <div className="flex flex-col gap-2">
      {label && (
        <Label htmlFor="date" className="text-sm font-medium dark:text-gray-200 text-gray-700">
          {label}
        </Label>
      )}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            id="date"
            className="w-full justify-between font-normal"
          >
            {date ? date.toLocaleDateString('es-ES', { 
              day: '2-digit', 
              month: '2-digit', 
              year: 'numeric' 
            }) : "Seleccionar fecha"}
            <ChevronDownIcon className="h-4 w-4 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto overflow-hidden p-0" align="start">
          <Calendar
            mode="single"
            selected={date}
            captionLayout="dropdown"
            onSelect={(date: Date | undefined) => {
              setDate(date)
              onChange(date) // Llamar a la función onChange que recibe como prop
              setOpen(false)
            }}
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}

export function DateTimePicker({ 
  label, 
  value, 
  onChange 
}: { 
  label: string, 
  value: Date | undefined, 
  onChange: (date: Date | undefined) => void 
}) {
  const [open, setOpen] = useState(false)
  const [date, setDate] = useState<Date | undefined>(value || undefined)
  const [time, setTime] = useState<string>("")

  // Sincronizar el estado interno cuando cambie el valor externo
  useEffect(() => {
    setDate(value || undefined)
    if (value) {
      const hours = value.getHours().toString().padStart(2, '0')
      const minutes = value.getMinutes().toString().padStart(2, '0')
      setTime(`${hours}:${minutes}`)
    }
  }, [value])

  const handleDateChange = (selectedDate: Date | undefined) => {
    if (selectedDate && time) {
      const [hours, minutes] = time.split(':')
      const newDateTime = new Date(selectedDate)
      newDateTime.setHours(parseInt(hours), parseInt(minutes))
      setDate(newDateTime)
      onChange(newDateTime)
    } else {
      setDate(selectedDate)
      onChange(selectedDate)
    }
  }

  const handleTimeChange = (timeValue: string) => {
    setTime(timeValue)
    if (date && timeValue) {
      const [hours, minutes] = timeValue.split(':')
      const newDateTime = new Date(date)
      newDateTime.setHours(parseInt(hours), parseInt(minutes))
      onChange(newDateTime)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <Label htmlFor="datetime" className="px-1 dark:text-gray-200 text-gray-700">
        {label}
      </Label>
      <div className="flex gap-2">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              id="datetime"
              className="w-48 justify-between font-normal"
            >
              {date ? date.toLocaleDateString() : "Seleccionar fecha"}
              <ChevronDownIcon />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto overflow-hidden p-0" align="start">
            <Calendar
              mode="single"
              selected={date}
              captionLayout="dropdown"
              onSelect={(selectedDate: Date | undefined) => {
                handleDateChange(selectedDate)
                setOpen(false)
              }}
            />
          </PopoverContent>
        </Popover>
        
        <Input
          type="time"
          value={time}
          onChange={(e) => handleTimeChange(e.target.value)}
          className="w-32"
          placeholder="HH:MM"
        />
      </div>
    </div>
  )
}