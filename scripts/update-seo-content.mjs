import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config()

const supabaseUrl = process.env.VITE_SUPABASE_URL
const supabaseServiceKey = process.env.VITE_SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_SERVICE_ROLE_KEY in environment.')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

const generateDescription = (name, categoryName, isAr = false) => {
  if (isAr) {
    return `اكتشف ${name} عالي الجودة من فئة ${categoryName}. مصمم خصيصًا لتوفير أقصى درجات الأداء والموثوقية لسيارتك. سواء كنت تبحث عن المتانة أو التوافق التام، فإن هذا المنتج يلبي أعلى المعايير لضمان قيادة آمنة وسلسة.`
  }
  return `Discover the high-quality ${name}, part of our premium ${categoryName} collection. Engineered for maximum performance and reliability for your vehicle. Whether you are looking for durability or perfect compatibility, this product meets the highest standards to ensure a safe and smooth drive.`
}

const generateDescriptionFr = (name, categoryName) => {
  return `Découvrez ${name} de haute qualité, faisant partie de notre collection premium de ${categoryName}. Conçu pour offrir des performances et une fiabilité maximales à votre véhicule. Que vous recherchiez la durabilité ou une compatibilité parfaite, ce produit répond aux normes les plus strictes pour garantir une conduite sûre et fluide.`
}

async function run() {
  console.log('Starting SEO Content Update...')

  const { data: categories, error: catError } = await supabase.from('categories').select('*')
  if (catError) {
    console.error('Error fetching categories:', catError)
    return
  }

  const { data: products, error: prodError } = await supabase.from('products').select('*')
  if (prodError) {
    console.error('Error fetching products:', prodError)
    return
  }

  for (const product of products) {
    const category = categories.find(c => c.id === product.category_id)
    const categoryName = category ? category.name : 'Auto Parts'

    let parsedName = { en: product.name, fr: product.name, ar: product.name }
    let parsedDesc = { en: product.description, fr: product.description, ar: product.description }

    try { parsedName = JSON.parse(product.name) } catch (e) { }
    try { parsedDesc = JSON.parse(product.description) } catch (e) { }

    const enName = parsedName.en || product.name
    const frName = parsedName.fr || enName
    const arName = parsedName.ar || enName

    const newDesc = {
      en: generateDescription(enName, categoryName, false),
      fr: generateDescriptionFr(frName, categoryName),
      ar: generateDescription(arName, categoryName, true)
    }

    const { error: updateError } = await supabase
      .from('products')
      .update({ description: JSON.stringify(newDesc) })
      .eq('id', product.id)

    if (updateError) {
      console.error(`Error updating product ${product.id}:`, updateError)
    } else {
      console.log(`Successfully updated descriptions for product: ${enName}`)
    }
  }

  console.log('Finished updating SEO content.')
}

run()
