package utumishiorg.example.app.route

import io.ktor.http.HttpStatusCode
import io.ktor.server.request.*
import io.ktor.server.response.*
import io.ktor.server.routing.*
import utumishiorg.example.app.model.Doctor
import utumishiorg.example.app.service.DoctorService

fun Routing.DoctorRoutes(doctorService: DoctorService) {
    // GET /doctors - list all doctors
    get("/doctors") {
        val doctors = doctorService.getAllDoctors()
        call.respond(doctors)
    }

    // GET /doctors/{id} - get doctor by ID
    get("/doctors/{id}") {
        val id = call.parameters["id"]?.toIntOrNull()
            ?: run {
                call.respond(HttpStatusCode.BadRequest, "Invalid doctor ID")
                return@get
            }
        val doctor = doctorService.findById(id)
        if (doctor != null) {
            call.respond(doctor)
        } else {
            call.respond(HttpStatusCode.NotFound, "Doctor with ID $id not found")
        }
    }

    // POST /doctors - create a new doctor
    post("/doctors") {
        val doctor = call.receive<Doctor>()
        val result = doctorService.addDoctor(doctor)
        when {
            result.isSuccess -> call.respond(HttpStatusCode.Created, result.getOrThrow())
            else -> call.respond(HttpStatusCode.BadRequest, result.exceptionOrNull?.message ?: "Failed to create doctor")
        }
    }

    // PUT /doctors/{id} - update an existing doctor
    put("/doctors/{id}") {
        val id = call.parameters["id"]?.toIntOrNull()
            ?: run {
                call.respond(HttpStatusCode.BadRequest, "Invalid doctor ID")
                return@put
            }
        val updated = call.receive<Doctor>()
        val result = doctorService.updateDoctor(id, updated)
        when {
            result.isSuccess -> call.respond(result.getOrThrow())
            else -> call.respond(HttpStatusCode.NotFound, result.exceptionOrNull?.message ?: "Doctor not found")
        }
    }

    // DELETE /doctors/{id} - delete a doctor
    delete("/doctors/{id}") {
        val id = call.parameters["id"]?.toIntOrNull()
            ?: run {
                call.respond(HttpStatusCode.BadRequest, "Invalid doctor ID")
                return@delete
            }
        val removed = doctorService.removeDoctor(id)
        if (removed) {
            call.respond(HttpStatusCode.NoContent)
        } else {
            call.respond(HttpStatusCode.NotFound, "Doctor with ID $id not found")
        }
    }

    // GET /doctors/search?name=... - search doctors by name
    get("/doctors/search") {
        val name = call.parameters["name"]
            ?: run {
                call.respond(HttpStatusCode.BadRequest, "Missing 'name' query parameter")
                return@get
            }
        val results = doctorService.findByName(name)
        call.respond(results)
    }

    // GET /doctors/specialty?specialty=Cardiology - filter by specialty
    get("/doctors/specialty") {
        val specialty = call.parameters["specialty"]
            ?: run {
                call.respond(HttpStatusCode.BadRequest, "Missing 'specialty' query parameter")
                return@get
            }
        val results = doctorService.findBySpecialty(specialty)
        call.respond(results)
    }
}