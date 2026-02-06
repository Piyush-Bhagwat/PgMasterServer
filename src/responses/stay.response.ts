import { StayDocument } from "../models/stay.model.js";

export const StayResponse = {
    async formatSingle(stay) {
        return {
            userId: stay.userId,
            room: stay.bedId?.roomId
                ? {
                      id: stay.bedId.roomId._id,
                      floor: stay.bedId.roomId.floor ?? null,
                      number: stay.bedId.roomId.roomNumber,
                  }
                : null,

            bed: {
                id: stay.bedId._id,
                number: stay.bedId.bedNumber,
            },
            joinDate: stay.joinDate,
            expectedLeaveDate: stay.expectedLeaveDate,
            leftAt: stay.leftAt,
            status: stay.status,
            monthlyRent: stay.monthlyRent,
            securityDeposit: stay.securityDeposit,
            depositRefunded: stay.depositRefunded,
            id: stay._id,
            meta: {
                createdAt: stay.createdAt,
                updatedAt: stay.updatedAt,
            },
        };
    },

    async autoPopulate(stay) {
        const populatedStay = await stay.populate([
            {
                path: "bedId",
                select: "bedNumber roomId",
                populate: { path: "roomId", select: "floor roomNumber" },
            },
        ]);

        return this.formatSingle(populatedStay);
    },
};
