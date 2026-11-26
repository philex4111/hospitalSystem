val ktorVersion = "3.6.1"
val flywayVersion = "13.13.0"
val postgresVersion = "42.7.13"
val jjwtVersion = "0.13.0"
val exposedVersion = "0.56.0"

buildscript {
    dependencies {
        classpath("org.flywaydb:flyway-database-postgresql:13.13.0")
        classpath("org.postgresql:postgresql:42.7.13")
    }
}

plugins {
    id("buildsrc.convention.kotlin-jvm")
    application
    kotlin("plugin.serialization") version "2.3.21"
    id("org.flywaydb.flyway") version "13.13.0"
}

dependencies {
    implementation(project(":utils"))
    implementation("org.jetbrains.kotlinx:kotlinx-serialization-json:1.6.3")

    // Ktor Server
    implementation("io.ktor:ktor-server-core:$ktorVersion")
    implementation("io.ktor:ktor-server-netty:$ktorVersion")
    implementation("io.ktor:ktor-server-content-negotiation:$ktorVersion")
    implementation("io.ktor:ktor-serialization-kotlinx-json:$ktorVersion")
    implementation("io.ktor:ktor-server-auth:$ktorVersion")
    implementation("io.ktor:ktor-server-auth-jwt:$ktorVersion")
    implementation("io.ktor:ktor-server-cors:$ktorVersion")
    implementation("io.ktor:ktor-server-call-logging:$ktorVersion")
    implementation("io.ktor:ktor-server-conditional-headers:$ktorVersion")
    implementation("io.ktor:ktor-server-status-pages:$ktorVersion")
    implementation("io.ktor:ktor-server-default-headers:$ktorVersion")

    // JWT - using auth0 java-jwt (compatible with JwtAuthConfig)
    implementation("com.auth0:java-jwt:4.5.0")

    // Database & Multi-Tenant
    implementation("org.postgresql:postgresql:$postgresVersion")
    implementation("com.zaxxer:HikariCP:6.2.1")
    implementation("org.flywaydb:flyway-core:$flywayVersion")
    implementation("org.flywaydb:flyway-database-postgresql:$flywayVersion")
    implementation("org.jetbrains.exposed:exposed-core:${exposedVersion}")
    implementation("org.jetbrains.exposed:exposed-jdbc:${exposedVersion}")
    implementation("org.jetbrains.exposed:exposed-dao:${exposedVersion}")

    // Logging
    implementation("ch.qos.logback:logback-classic:1.6.7")
    implementation("org.slf4j:slf4j-api:2.0.16")

    // Config
    implementation("com.typesafe:config:1.4.3")

    // Testing
    testImplementation(kotlin("test-junit5"))
    testImplementation("org.junit.jupiter:junit-jupiter:5.10.0")
    testImplementation("io.ktor:ktor-server-test-host:$ktorVersion")
}

application {
    mainClass = "utumishiorg.example.app.AppKt"
}

flyway {
    url = providers.gradleProperty("flyway.url").orElse("jdbc:postgresql://localhost:5432/hospital_master").get()
    user = providers.gradleProperty("flyway.user").orElse("postgres").get()
    password = providers.gradleProperty("flyway.password").orElse("postgres").get()
    locations = arrayOf("classpath:db/migration")
    baselineOnMigrate = true
}

tasks.withType<Test> {
    useJUnitPlatform()
}