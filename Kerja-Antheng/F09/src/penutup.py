# Penutup tambahan v06. Suai beda elevasi dapur dan selasar, arah rusuk mengikuti tepian.
Dk=E+.357
cube('Kanopi_bordes',kr,(X+.4,cut/2,Dk-.066),(.8,cut,.132),'sheet')
cube('Plafon_bordes',kr,(X+.4,cut/2,E+.20),(.8,cut,.053),'white')
cube('Lis_bordes',kr,(X+.77,cut/2,E+.175),(.083,cut,.357),'plaster')
capBottom=E-front_rise-T+.267
cube('Penutup_beda_tinggi',kr,((ix+X+.8)/2,cut-.031,(capBottom+Dk)/2),(kw+.8,.059,Dk-capBottom),'plaster')
cube('Lis_tepi_dapur',kr,(ix+.035,ky,E+.117),(.072,kitchen_depth,.297),'plaster')
cube('Lis_siku',kr,(X+.38,cut+.036,E+.302-front_rise/2),(.84,.094,front_rise+.046),'sheet')
cube('Tutup_ujung_sel',roof1,((gx+X)/2,back-.078,(E+T+2.5)/2),(walk_depth,.153,eave_height-2.5),'plaster')
cube('Lis_belakang_indoor',rinside,((gx+ix)/2,back-.032,E+.158),(room_depth,.072,.316),'plaster')
cube('Lis_luar_indoor',rinside,(ix+.036,yc,E+.155),(.078,length,.324),'plaster')
cube('Flashing_selasar',roof1,(gx,yc,E+.409),(.193,length,.12),'sheet')
if not block:
 def ribs(span,depth):
  count=round(span/(.56 if web else .305))
  for j in range(count):
   x=(j+.5)*span/count
   box((x,depth/2,.013),(.031,depth-.044,.032),'sheet')
  for y in [.023,depth-.023]:box((span/2,y,.016),(span,.042,.041),'sheet')
 part('Seng_atas_dapur',kr,(ix,-D0,Dk),'Architecture',lambda:ribs(kw,kitchen_depth),bev=.003,lod=True)
 part('Seng_bordes',kr,(X,0,Dk),'Architecture',lambda:ribs(.8,cut),bev=.003,lod=True)
 part('Seng_indoor',rinside,(ix,cut,E+.346),'Architecture',lambda:ribs(room_depth,length),bev=.003,lod=True)
 cube('Tutup_nok_utama',newroof,(mid,-D0/2,E+.39+roof_pitch*half+.044),(W+.255,.205,.077),'sheet',bev=.027)
 cube('Siku_galeri',roof1,(X-.052,yc,E+.478),(.112,length,.045),'sheet')
 # Tutup sambungan samping yang tampak di ujung selasar
 cube('Tepi_luar_sel',roof1,((X+gx)/2,back-.061,E+.471),(walk_depth,.114,.05),'sheet')

