# Cómo subir Folder Flow a SharePoint

Esta guía explica **de forma práctica** las opciones para llevar esta aplicación (Folder Flow) a SharePoint y qué pasos seguir.

---

## Resumen: 3 formas de “subir” la app a SharePoint

| Opción | Qué significa | Dificultad | Cuándo usarla |
|--------|----------------|------------|----------------|
| **A. SPFx (Web Part)** | La app se convierte en un **componente nativo** de SharePoint (aparece como un Web Part en una página). | Alta | Cuando quieres que la herramienta viva **dentro** de SharePoint/Teams y con el mismo login (SSO). |
| **B. App aparte + APIs** | La app sigue siendo una **web independiente** (por ejemplo en Azure) y solo **conecta** a SharePoint para datos y archivos. | Media | Cuando quieres mantener el código actual (Vite/React) y solo cambiar de dónde se leen/guardan los datos. |
| **C. Iframe en una página** | Haces **build** de la app (archivos estáticos) y la **incrustas** en una página de SharePoint con un iframe. | Baja | Para probar rápido sin cambiar mucho el código; la app se ve dentro de la página pero sigue siendo una URL externa. |

A continuación se detalla cada opción y los pasos concretos.

---

## Opción A: SharePoint Framework (SPFx) – App nativa en SharePoint

**Qué es:** Reconstruir la aplicación como un **Web Part** de SharePoint usando el framework oficial de Microsoft (SPFx). La app corre dentro de SharePoint y usa el usuario que ya tiene la sesión iniciada.

**Pasos generales:**

1. **Instalar Node.js LTS** (v18 o v20) y Yeoman:
   ```bash
   npm install -g yo gulp
   npm install -g @microsoft/generator-sharepoint
   ```

2. **Crear un proyecto SPFx nuevo:**
   ```bash
   mkdir FolderFlowSPFx
   cd FolderFlowSPFx
   yo @microsoft/sharepoint
   ```
   - Nombre del solution: por ejemplo `Folder Flow`
   - Tipo: **Web Part**
   - Framework: **React**
   - Nombre del Web Part: por ejemplo `FolderFlow`

3. **Migrar la lógica y la UI:**
   - Copiar componentes de `src/components/` al proyecto SPFx (carpeta `src/webparts/...`).
   - Reutilizar `src/types.ts` y la lógica de negocio.
   - Sustituir llamadas a `localStorage` por llamadas a SharePoint (listas y bibliotecas) usando el **contexto** de SPFx (`this.context`) para obtener el sitio y el usuario actual.

4. **Conectar a listas y bibliotecas:**
   - Crear en SharePoint las listas (Ofertas, Proyectos) y la biblioteca de documentos con las columnas que ya tienes en el MVP.
   - En el código del Web Part, usar **REST** (`/_api/web/lists/...`) o **Microsoft Graph** para leer/escribir ofertas, proyectos y archivos.

5. **Empaquetar y desplegar:**
   ```bash
   gulp bundle --ship
   gulp package-solution --ship
   ```
   Subes el `.sppkg` al **Catálogo de aplicaciones** de tu tenant y luego añades el Web Part a un sitio de SharePoint.

**Ventaja:** Integración total con SharePoint y Teams; un solo login.  
**Inconveniente:** Hay que adaptar el proyecto de Vite/React al formato SPFx (Webpack, estructura de carpetas, contexto de SPFx).

Documentación oficial: [SharePoint Framework Overview](https://docs.microsoft.com/en-us/sharepoint/dev/spfx/sharepoint-framework-overview).

---

## Opción B: App independiente (Azure u otro hosting) + SharePoint como backend

**Qué es:** Mantener la app tal como está (Vite + React) y alojarla en un servicio (por ejemplo **Azure Static Web Apps** o **Azure App Service**). La app **no** corre dentro de SharePoint, pero **sí** usa SharePoint para guardar ofertas, proyectos y archivos.

**Pasos generales:**

1. **Registrar la app en Azure AD (Microsoft Entra):**
   - En Azure Portal → **Registros de aplicaciones** → Nueva inscripción.
   - Tipo: “Cuenta en cualquier directorio organizativo”.
   - URIs de redirección: la URL de tu app (ej. `https://tu-app.azurestaticapps.net`).
   - En “Permisos de API” añadir: por ejemplo `Sites.ReadWrite.All` (o más restrictivo según necesidad) y `User.Read` para el usuario actual.

2. **Autenticación en la app (MSAL):**
   ```bash
   npm install @azure/msal-browser @azure/msal-react
   ```
   - Configurar `MsalProvider` con el Client ID y el tenant.
   - Obtener el usuario con `useMsal()` y usar su nombre/email como “usuario actual” (en lugar del dropdown “I am”).

3. **Sustituir `localStorage` por SharePoint:**
   - El proyecto ya tiene una capa de API (`src/api/`). Hay que implementar las mismas funciones pero llamando a **SharePoint REST** o **Microsoft Graph**.
   - Ejemplo: `createOffer` en lugar de guardar en `localStorage`, hace un `POST` a `/_api/web/lists/getbytitle('Offers')/items` con los metadatos.
   - Archivos: subir a bibliotecas de documentos con `/_api/web/getfolderbyserverrelativeurl('...')/files/add(...)` o con Graph `drive/items/.../children`.

4. **Build y despliegue en Azure:**
   ```bash
   npm run build
   ```
   - **Azure Static Web Apps:** Conectar el repositorio (GitHub/Azure DevOps) y configurar el build con `npm run build` y la carpeta `dist`.
   - O subir la carpeta `dist` a un **App Service** o a un **blob storage** con sitio estático.

5. **En SharePoint:** No “subes” la app dentro de SharePoint; solo pones un **enlace** en un sitio o en Teams a la URL de la app (por ejemplo en el menú o en una página).

**Ventaja:** Mantienes tu stack actual (Vite, React, TypeScript).  
**Inconveniente:** Tienes que implementar toda la capa de SharePoint (listas, bibliotecas, permisos) y la autenticación con MSAL.

Puedes usar como referencia el archivo `src/api/sharePoint.stub.ts` y el `SHAREPOINT.md` del proyecto para el diseño de listas y columnas.

---

## Opción C: Iframe en una página de SharePoint (prueba rápida)

**Qué es:** Generar la versión de producción de la app (HTML/JS/CSS estáticos) y mostrarla **dentro** de una página de SharePoint usando un iframe o el web part “Embed”.

**Pasos:**

1. **Build de la app:**
   ```bash
   npm run build
   ```
   Se genera la carpeta `dist/` con `index.html` y los recursos.

2. **Subir los archivos a un sitio accesible por URL:**
   - **Opción 1:** Subir la carpeta `dist` a una **biblioteca de documentos** del mismo sitio de SharePoint (por ejemplo una carpeta “FolderFlow”) y que la raíz sea la URL de esa carpeta (según cómo esté configurado el sitio).
   - **Opción 2:** Subir `dist` a **Azure Blob Storage** (contenedor con hospedaje de sitios estáticos) o a **Azure Static Web Apps** y obtener una URL pública (ej. `https://xxx.z22.web.core.windows.net` o `https://xxx.azurestaticapps.net`).

3. **En SharePoint:**
   - Crear o editar una **página moderna**.
   - Añadir el web part **“Embed”** (o “Insertar” → “Parte” → “Incorporar”).
   - Pegar la **URL** donde está tu app (la de la carpeta en SharePoint o la de Azure).
   - Guardar y publicar la página.

4. **Limitaciones:**
   - La app sigue usando `localStorage` del navegador; los datos no están en SharePoint.
   - El “usuario actual” sigue siendo el que tengas hardcodeado (Carlos Torres) a menos que añadas login (MSAL) dentro de la app.
   - Para que los datos y archivos estén realmente en SharePoint, tendrás que implementar la **Opción B** (o A) y luego, si quieres, seguir incrustando la misma URL en un iframe.

**Ventaja:** Muy rápido para que alguien “vea” la app dentro de SharePoint.  
**Inconveniente:** No es una integración real; es solo visual. Para datos y archivos en SharePoint hace falta Opción A o B.

---

## Qué necesitas tener en SharePoint (para A o B)

Cuando la app **sí** use SharePoint como backend (A o B), necesitas:

1. **Listas:**
   - Una lista **Ofertas** (o “Offers”) con columnas: GID, Miebach Office, Office Region, Creation Date, Customer Name, Service Pillar, Service Line, Offer Name, Project Type, Billing Partner, Project Manager, Status, etc.
   - Una lista **Proyectos** (o “Projects”) con columnas similares más: Starting Date, Project Year, Project Team, Additional Keywords, y una referencia a la oferta (si usas listas separadas).

2. **Biblioteca de documentos:**
   - Por ejemplo “Offer & Project Files”, con carpetas por oferta/proyecto y **valores por defecto** en las columnas de la carpeta para que los archivos que se suban hereden GID, Tipo de documento, etc.

3. **Permisos:**
   - Que los usuarios que usen la app tengan al menos permisos de **lectura/escritura** en esas listas y en la biblioteca.

El archivo **SHAREPOINT.md** (en inglés) del proyecto describe con detalle el diseño de listas, columnas, contenido y “copy to storage” (KM Team y MarCom).

---

## Recomendación según tu caso

- **Solo quieres mostrar la app dentro de una página de SharePoint rápido:** usa **Opción C** (iframe).
- **Quieres que los datos y archivos estén en SharePoint pero mantener este código (Vite/React):** usa **Opción B** (app en Azure + APIs de SharePoint).
- **Quieres la máxima integración (Web Part nativo, mismo login, mismo look):** usa **Opción A** (SPFx).

Si me dices cuál opción te interesa (A, B o C), puedo detallar los pasos siguientes solo para esa (por ejemplo: “paso a paso para Opción B con Azure Static Web Apps”).  
Para más detalle técnico de listas, APIs y “copy to storage”, sigue el **SHAREPOINT.md** del repositorio.
