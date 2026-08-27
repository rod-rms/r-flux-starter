
CREATE POLICY "Ver proprios documentos do projeto" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'documentos-projeto' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Enviar proprios documentos do projeto" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'documentos-projeto' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Atualizar proprios documentos do projeto" ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'documentos-projeto' AND auth.uid()::text = (storage.foldername(name))[1])
WITH CHECK (bucket_id = 'documentos-projeto' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Apagar proprios documentos do projeto" ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'documentos-projeto' AND auth.uid()::text = (storage.foldername(name))[1]);
