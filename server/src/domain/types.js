// Tipos de autorización. Las 3 tarjetas de la app del residente se traducen en 4
// variantes de comunicación, porque "Autorizá empresas" mezcla dos casos distintos.
//
//  Tarjeta "Completá sus datos"      -> manual              (A)
//  Tarjeta "¿No tenés sus datos?"    -> autoregistro        (B)
//  Tarjeta "Autorizá empresas"       -> servicio_particular (C)  plomero, electricista...
//                                    -> empresa             (D)  Pedidos Ya, Frávega, Coto...

export const AUTH_TYPES = ['manual', 'autoregistro', 'servicio_particular', 'empresa'];

export const AUTH_TYPE_LABELS = {
  manual: 'A · Carga manual',
  autoregistro: 'B · Link de autoregistro',
  servicio_particular: 'C · Servicio particular',
  empresa: 'D · Empresa o delivery',
};
