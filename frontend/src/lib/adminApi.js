const base=(import.meta.env.VITE_ADMIN_API_URL||'').trim().replace(/\/+$/,'');
export async function adminRequest(path,{token,data}={}){
  if(!base)throw Error('Сервер админки не настроен. Укажите VITE_ADMIN_API_URL в GitHub Actions.');
  let response;try{response=await fetch(base+path,{method:data===undefined?'GET':'POST',headers:{...(token?{Authorization:`Bearer ${token}`} : {}),...(data===undefined?{}:{'Content-Type':'application/json'})},body:data===undefined?undefined:JSON.stringify(data),signal:AbortSignal.timeout(180000)});}catch{throw Error('Не удалось подключиться к Render. Проверьте адрес и состояние сервера.');}
  const result=await response.json().catch(()=>({}));if(!response.ok)throw Object.assign(Error(result.error||'Ошибка сервера.'),{status:response.status});return result;
}
export function encodeFile(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=()=>reject(Error('Не удалось прочитать файл.'));reader.readAsDataURL(file);});}
