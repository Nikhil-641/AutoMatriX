export interface Zap{
    "id": string,
    "name": string,
    "description":string,
    "userId": number,
    "createdAt": string,
    "trigger": TriggerType
    "actions": ActionType[]
    "isPublished":boolean
}

export interface AvailableTriggers{
            "id": string
            "name": string
            "description": string
            "image": string
            "triggers":TriggerType[]
        }


export interface AvailableActions{
            "id": string
            "name": string
            "description": string
            "image": string
            "actions":ActionType[]
        }


export interface ActionType{
        "id": string,
        "zapId": string,
        "typeId": string,
        "order": number,
        "type": {
          "id": string,
          "name": string,
          "description": string
          "image": string
        }
}

export interface TriggerType{
      "id": string,
      "zapId": string,
      "typeId": string,
      "type": {
        "id": string,
        "name": string,
        "description": string
        "image": string
      }
}