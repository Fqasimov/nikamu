/** From the house's Instagram profile. */
export const WHATSAPP = '994103037876'
export const PHONE = '+994 10 303 78 76'
export const INSTAGRAM = 'nikamu.az'
export const instagramUrl = `https://www.instagram.com/${INSTAGRAM}/`

export const whatsappUrl = (message: string) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`
export const askAbout = (piece: string) => whatsappUrl(`Hello nika mu, I would like to ask about the ${piece}.`)
export const hello = whatsappUrl('Hello nika mu, I have a question.')
