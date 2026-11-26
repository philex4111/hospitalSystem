package utumishiorg.example.app.route

import io.ktor.http.HttpStatusCode
import io.ktor.server.request.*
import io.ktor.server.response.*
import io.ktor.server.routing.*
import utumishiorg.example.app.model.Patient
import utumishiorg.example.app.model.enums.Gender
import utumishiorg.example.app.service.PatientService

fun Routing.PatientRoutes(patientService: PatientService) {
    // GET /patients - list all patients
    get("/patients") {
        val patients = patientService.getAllPatients()
        call.respond(patients)
    }

    // GET /patients/{id} - get patient by ID
    get("/patients/{id}") {
        val id = call.parameters["id"]?.toIntOrNull()
            ?: run {
                call.respond(HttpStatusCode.BadRequest, "Invalid patient ID")
                return@get
            }
        val patient = patientService.findById(id)
        if (patient != null) {
            call.respond(patient)
        } else {
            call.respond(HttpStatusCode.NotFound, "Patient with ID $id not found")
        }
    }

    // POST /patients - create a new patient
    post("/patients") {
        val patient = call.receive<Patient>()
        val result = patientService.addPatient(patient)
        when {
            result.isSuccess -> call.respond(HttpStatusCode.Created, result.getOrThrow())
            else -> call.respond(HttpStatusCode.BadRequest, result.exceptionOrNull?.message ?: "Failed to create patient")
        }
    }

    // PUT /patients/{id} - update an existing patient
    put("/patients/{id}") {
        val id = call.parameters["id"]?.toIntOrNull()
            ?: run {
                call.respond(HttpStatusCode.BadRequest, "Invalid patient ID")
                return@put
            }
        val updated = call.receive<Patient>()
        val result = patientService.updatePatient(id, updated)
        when {
            result.isSuccess -> call.respond(result.getOrThrow())
            else -> call.respond(HttpStatusCode.NotFound, result.exceptionOrNull?.message ?: "Patient not found")
        }
    }

    // DELETE /patients/{id} - delete a patient
    delete("/patients/{id}") {
        val id = call.parameters["id"]?.toIntOrNull()
            ?: run {
                call.respond(HttpStatusCode.BadRequest, "Invalid patient ID")
                return@delete
            }
        val removed = patientService.removePatient(id)
        if (removed) {
            call.respond(HttpStatusCode.NoContent)
        } else {
            call.respond(HttpStatusCode.NotFound, "Patient with ID $id not found")
        }
    }

    // GET /patients/search?name=... - search patients by name
    get("/patients/search") {
        val name = call.parameters["name"]
            ?: run {
                call.respond(HttpStatusCode.BadRequest, "Missing 'name' query parameter")
                return@get
            }
        val results = patientService.findByName(name)
        call.respond(results)
    }

    // GET /patients/gender?gender=MALE - filter by gender
    get("/patients/gender") {
        val genderStr = call.parameters["gender"]
            ?: run {
                call.respond(HttpStatusCode.BadRequest, "Missing 'gender' query parameter")
                return@get
            }
        val gender = try {
            Gender.valueOf(genderStr.uppercase())
        } catch (e: IllegalArgumentException) {
            call.respond(HttpStatusCode.BadRequest, "Invalid gender. Use: MALE, FEMALE, OTHER")
            return@get
        }
        val results = patientService.findByGender(gender)
        call.respond(results)
    }
}