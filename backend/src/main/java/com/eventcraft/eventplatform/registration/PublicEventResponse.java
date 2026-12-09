package com.eventcraft.eventplatform.registration;

import com.eventcraft.eventplatform.event.EventResponse;
import com.eventcraft.eventplatform.formfield.FormFieldDto;
import com.eventcraft.eventplatform.landingpage.LandingPageDto;
import com.eventcraft.eventplatform.ticket.TicketCapacitySummary;

import java.util.List;

public record PublicEventResponse(
        EventResponse event,
        LandingPageDto landingPage,
        List<FormFieldDto> formFields,
        TicketCapacitySummary tickets,
        boolean registrationOpen,
        String registrationStatusMessage
) {
}
