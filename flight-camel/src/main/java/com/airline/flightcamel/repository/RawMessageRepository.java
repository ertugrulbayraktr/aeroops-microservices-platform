package com.airline.flightcamel.repository;

import com.mongodb.client.MongoClient;
import com.mongodb.client.MongoCollection;
import com.mongodb.client.model.Filters;
import com.mongodb.client.model.Indexes;
import com.mongodb.client.model.Sorts;
import com.mongodb.client.model.Updates;
import io.quarkus.runtime.StartupEvent;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.enterprise.event.Observes;
import jakarta.inject.Inject;
import org.bson.Document;
import org.bson.types.ObjectId;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/**
 * Staging katmani: Kafka'dan gelen her mesaj once buraya ham haliyle yazilir.
 * Status alani mesajin yasam dongusunu izler:
 *   RECEIVED  -> Mongo'ya yazildi, henuz islenmedi
 *   PROCESSED -> Flight Service basariyla kabul etti
 *   FAILED    -> Service hata dondu (error alaninda sebebi durur)
 */
@ApplicationScoped
public class RawMessageRepository {

    public static final String STATUS_RECEIVED = "RECEIVED";
    public static final String STATUS_PROCESSED = "PROCESSED";
    public static final String STATUS_FAILED = "FAILED";

    @Inject
    MongoClient mongoClient;

    private MongoCollection<Document> collection() {
        return mongoClient.getDatabase("flightops").getCollection("raw_messages");
    }

    /**
     * Liste ekrani status filtresi + receivedAt siralamasi kullanir;
     * koleksiyon buyudugunde sorgularin yavaslamamasi icin acilista index olustur.
     * createIndex idempotent'tir: index zaten varsa hicbir sey yapmaz.
     */
    void onStart(@Observes StartupEvent event) {
        collection().createIndex(Indexes.descending("receivedAt"));
        collection().createIndex(Indexes.ascending("status"));
    }

    /** Ham mesaji RECEIVED olarak kaydeder ve uretilen id'yi dondurur. */
    public String saveReceived(String payload) {
        Document doc = new Document()
                .append("payload", payload)
                .append("legId", extractLegId(payload))
                .append("status", STATUS_RECEIVED)
                .append("receivedAt", Instant.now().toString());
        collection().insertOne(doc);
        return doc.getObjectId("_id").toHexString();
    }

    public void markProcessed(String id) {
        collection().updateOne(
                Filters.eq("_id", new ObjectId(id)),
                Updates.combine(
                        Updates.set("status", STATUS_PROCESSED),
                        Updates.set("processedAt", Instant.now().toString())));
    }

    public void markFailed(String id, String error) {
        collection().updateOne(
                Filters.eq("_id", new ObjectId(id)),
                Updates.combine(
                        Updates.set("status", STATUS_FAILED),
                        Updates.set("processedAt", Instant.now().toString()),
                        Updates.set("error", error)));
    }

    /** Izleme ekrani icin: en yeni mesajlar ustte, istege bagli status filtresi. */
    public List<Document> list(String status, int limit) {
        var filter = (status == null || status.isBlank())
                ? new Document()
                : Filters.eq("status", status);

        List<Document> result = new ArrayList<>();
        collection().find(filter)
                .sort(Sorts.descending("receivedAt"))
                .limit(limit)
                .forEach(doc -> {
                    doc.put("id", doc.getObjectId("_id").toHexString());
                    doc.remove("_id");
                    result.add(doc);
                });
        return result;
    }

    /** Gosterim kolayligi icin payload'dan legId'yi cekmeye calisir; basaramazsa null. */
    private String extractLegId(String payload) {
        try {
            // Bazi producer'lar (orn. PowerShell pipe) basa BOM karakteri ekler;
            // JSON parse'i bozmamasi icin temizle
            String clean = payload.replace("\uFEFF", "").trim();
            return Document.parse(clean).getString("legId");
        } catch (Exception e) {
            return null;
        }
    }
}
