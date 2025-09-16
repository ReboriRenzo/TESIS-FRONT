import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function log(message: string | any) {
  if(process.env.DRYRUN) {
    if (typeof message === 'object' && message !== null) {
      console.log(JSON.stringify(message, null, 2));
    } else {
      console.log(message);
    }
  }
}